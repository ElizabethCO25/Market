/** Sesión del cliente: usuario autenticado, perfil, saldo a favor y aplicación de códigos de invitación. */

import "server-only"
import type { CreditBalances } from "@/domain/checkout"
import { makeReferralCode, normalizeInviteCode, REFERRAL_REWARD_CENTS } from "@/domain/referral"
import type { Viewer } from "@/features/types"
import { isSupabaseConfigured } from "@/lib/supabase/config"
import { getSupabaseServerClient } from "@/lib/supabase/server"
import type { Prisma } from "@/generated/prisma/client"
import { getDb } from "./db"
import { notifyWelcome } from "./notifications"
import { loadStoreSettings } from "./settings"

type Tx = Prisma.TransactionClient

/** Error de sesión del cliente: la acción requiere iniciar sesión. */
export class AuthError extends Error {
  constructor() {
    super("Tu sesión expiró. Vuelve a iniciar sesión.")
  }
}

/** Usuario autenticado según Supabase (valida el token contra el servidor de Auth). */
export async function getAuthUser() {
  if (!isSupabaseConfigured) return null
  const supabase = await getSupabaseServerClient()
  const { data } = await supabase.auth.getUser()
  return data.user ?? null
}

/** Saldo a favor por origen. Los usos se registran como montos negativos del mismo origen. */
export async function creditBalances(db: Tx | ReturnType<typeof getDb>, profileId: string): Promise<CreditBalances> {
  const rows = await db.creditEntry.groupBy({
    by: ["reason"],
    where: { profileId },
    _sum: { amountCents: true },
  })
  const balances: CreditBalances = { incidents: 0, referrals: 0 }
  for (const row of rows) {
    const sum = row._sum.amountCents ?? 0
    if (row.reason === "REFERIDO") balances.referrals += sum
    else balances.incidents += sum
  }
  return { incidents: Math.max(0, balances.incidents), referrals: Math.max(0, balances.referrals) }
}

async function uniqueReferralCode(tx: Tx, source: string): Promise<string> {
  for (let i = 0; i < 8; i++) {
    const code = makeReferralCode(source)
    const taken = await tx.profile.findUnique({ where: { referralCode: code }, select: { id: true } })
    if (!taken) return code
  }
  return `MKT-${crypto.randomUUID().slice(0, 8).toUpperCase()}`
}

/**
 * Aplica un código de invitación a un perfil sin referente. Acredita S/ 15 a quien se registra;
 * quien invitó recibe su beneficio cuando la persona invitada registra su primer pedido.
 */
export async function applyInviteCodeTx(tx: Tx, profileId: string, rawCode: string): Promise<{ ok: boolean; error?: string }> {
  const code = normalizeInviteCode(rawCode)
  if (!code) return { ok: false, error: "Ingresa un código." }
  const profile = await tx.profile.findUniqueOrThrow({ where: { id: profileId } })
  if (profile.referredById) return { ok: false, error: "Ya usaste un código de invitación." }
  const alreadyRewarded = await tx.creditEntry.count({ where: { profileId, reason: "REFERIDO", amountCents: { gt: 0 }, note: { startsWith: "Código" } } })
  if (alreadyRewarded) return { ok: false, error: "Ya usaste un código de invitación." }

  const referrer = await tx.profile.findUnique({ where: { referralCode: code } })
  if (referrer) {
    if (referrer.id === profileId) return { ok: false, error: "No puedes usar tu propio código." }
    await tx.profile.update({ where: { id: profileId }, data: { referredById: referrer.id } })
    await tx.creditEntry.create({
      data: { profileId, amountCents: REFERRAL_REWARD_CENTS, reason: "REFERIDO", note: `Código ${code}` },
    })
    return { ok: true }
  }

  const invitation = await tx.invitation.findUnique({ where: { code } })
  const now = new Date()
  if (
    !invitation ||
    (invitation.expiresAt && invitation.expiresAt < now) ||
    (invitation.maxUses !== null && invitation.usedCount >= invitation.maxUses)
  ) {
    return { ok: false, error: "El código no existe o ya no está vigente." }
  }
  await tx.invitation.update({ where: { id: invitation.id }, data: { usedCount: { increment: 1 } } })
  if (invitation.ownerId && invitation.ownerId !== profileId) {
    await tx.profile.update({ where: { id: profileId }, data: { referredById: invitation.ownerId } })
  }
  await tx.creditEntry.create({
    data: { profileId, amountCents: invitation.rewardCents, reason: "REFERIDO", note: `Código ${code}` },
  })
  return { ok: true }
}

/**
 * Crea el perfil la primera vez que un usuario autenticado llega al servidor
 * (registro con correo o Google). Aplica el código de invitación guardado en el registro.
 */
export async function ensureProfile(user: { id: string; email?: string | null; user_metadata?: Record<string, unknown> }) {
  const db = getDb()
  const existing = await db.profile.findUnique({ where: { id: user.id } })
  if (existing) return existing
  const meta = user.user_metadata ?? {}
  const email = (user.email ?? "").toLowerCase()
  const fullName = typeof meta.full_name === "string" ? meta.full_name.slice(0, 80) : null
  const profile = await db.$transaction(async (tx) => {
    const created = await tx.profile.upsert({
      where: { id: user.id },
      update: {},
      create: {
        id: user.id,
        email,
        fullName,
        referralCode: await uniqueReferralCode(tx, fullName || email),
        dataConsentAt: meta.data_consent ? new Date() : null,
      },
    })
    if (typeof meta.invite_code === "string" && meta.invite_code) {
      await applyInviteCodeTx(tx, created.id, meta.invite_code)
    }
    return created
  })
  // Bienvenida una sola vez, al crear el perfil. Si dos peticiones lo crean a la vez, pueden llegar dos.
  if (profile.email) {
    const settings = await loadStoreSettings()
    await notifyWelcome(profile.email, profile.referralCode, settings)
  }
  return profile
}

/** Perfil del usuario actual o AuthError. Uso obligatorio en toda acción con datos personales. */
export async function requireProfile() {
  const user = await getAuthUser()
  if (!user) throw new AuthError()
  const profile = await ensureProfile(user)
  if (!profile.isActive) throw new AuthError()
  return profile
}

/** Sesión del cliente con perfil y saldo a favor, o null si no hay sesión. */
export async function loadViewer(): Promise<Viewer | null> {
  const user = await getAuthUser()
  if (!user) return null
  const profile = await ensureProfile(user)
  const db = getDb()
  const [credits, address] = await Promise.all([
    creditBalances(db, profile.id),
    db.address.findFirst({ where: { profileId: profile.id }, orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }] }),
  ])
  return {
    id: profile.id,
    email: profile.email,
    fullName: profile.fullName,
    phone: profile.phone,
    referralCode: profile.referralCode ?? "",
    credits,
    districtSlug: address?.districtSlug ?? null,
    deletionRequestedAt: profile.deletionRequestedAt?.toISOString() ?? null,
  }
}
