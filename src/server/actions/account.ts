"use server"

/**
 * Server Actions de la cuenta del cliente: perfil, direcciones, referidos, pedido fijo y eliminación de datos.
 * Cada acción exige sesión (`requireProfile`) y filtra por el perfil del usuario.
 */

import { REFERRAL_REWARD_CENTS } from "@/domain/referral"
import { addressSchema, firstIssue, inviteCodeSchema, profileSchema, standingOrderSchema } from "@/features/schemas"
import type {
  ActionResult,
  AddressDTO,
  AddressInput,
  ProfileInput,
  ReferralDTO,
  SaveStandingOrderInput,
  StandingOrderDTO,
  Viewer,
} from "@/features/types"
import { fromDbDate, nextDeliveryDate } from "@/domain/schedule"
import { getDb } from "../db"
import { rateLimit } from "../rate-limit"
import { loadStoreSettings } from "../settings"
import { applyInviteCodeTx, creditBalances, loadViewer, requireProfile } from "../viewer"
import { fail, ok, run } from "./run"

/** Sesión y perfil del cliente actual (null si no hay sesión). */
export async function getViewerAction(): Promise<ActionResult<Viewer | null>> {
  return run(async () => ok(await loadViewer()))
}

/** Actualiza nombre y celular del perfil del cliente. */
export async function updateProfileAction(input: ProfileInput): Promise<ActionResult> {
  return run(async () => {
    const parsed = profileSchema.safeParse(input)
    if (!parsed.success) return fail(firstIssue(parsed.error))
    const profile = await requireProfile()
    await getDb().profile.update({ where: { id: profile.id }, data: parsed.data })
    return ok(null)
  })
}

/** Direcciones del cliente, la predeterminada primero. */
export async function listAddressesAction(): Promise<ActionResult<AddressDTO[]>> {
  return run(async () => {
    const profile = await requireProfile()
    const rows = await getDb().address.findMany({
      where: { profileId: profile.id },
      orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
    })
    return ok(rows.map(({ id, label, districtSlug, line1, reference, isDefault }) => ({ id, label, districtSlug, line1, reference, isDefault })))
  })
}

/** Crea o edita una dirección del cliente (solo propias). */
export async function saveAddressAction(input: AddressInput): Promise<ActionResult> {
  return run(async () => {
    const parsed = addressSchema.safeParse(input)
    if (!parsed.success) return fail(firstIssue(parsed.error))
    const settings = await loadStoreSettings()
    if (!settings.districts.some((d) => d.slug === parsed.data.districtSlug)) return fail("Elige un distrito válido.")
    const profile = await requireProfile()
    const { id, ...data } = parsed.data
    await getDb().$transaction(async (tx) => {
      const count = await tx.address.count({ where: { profileId: profile.id } })
      const isDefault = data.isDefault || count === 0 || (count === 1 && !!id)
      if (isDefault) await tx.address.updateMany({ where: { profileId: profile.id }, data: { isDefault: false } })
      const payload = { ...data, label: data.label || null, reference: data.reference || null, isDefault }
      if (id) {
        const updated = await tx.address.updateMany({ where: { id, profileId: profile.id }, data: payload })
        if (updated.count === 0) throw new Error("Dirección no encontrada")
      } else {
        if (count >= 10) throw new Error("Máximo de direcciones")
        await tx.address.create({ data: { ...payload, profileId: profile.id } })
      }
    })
    return ok(null)
  })
}

/** Elimina una dirección del cliente (solo propias). */
export async function deleteAddressAction(id: string): Promise<ActionResult> {
  return run(async () => {
    const profile = await requireProfile()
    await getDb().address.deleteMany({ where: { id: String(id), profileId: profile.id } })
    return ok(null)
  })
}

/** Código personal, invitaciones y saldo ganado por referidos. */
export async function getReferralsAction(): Promise<ActionResult<ReferralDTO>> {
  return run(async () => {
    const profile = await requireProfile()
    const db = getDb()
    const [credits, invitees, rewards, usedEntry] = await Promise.all([
      creditBalances(db, profile.id),
      db.profile.findMany({
        where: { referredById: profile.id },
        select: { id: true, fullName: true, email: true, createdAt: true, _count: { select: { orders: true } } },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      db.creditEntry.findMany({ where: { profileId: profile.id, reason: "REFERIDO", amountCents: { gt: 0 } }, select: { note: true } }),
      db.creditEntry.findFirst({ where: { profileId: profile.id, reason: "REFERIDO", note: { startsWith: "Código " } } }),
    ])
    const rewardedEmails = new Set(rewards.map((r) => r.note?.match(/^Referido (\S+)/)?.[1]).filter(Boolean))
    return ok({
      code: profile.referralCode ?? "",
      rewardCents: REFERRAL_REWARD_CENTS,
      credits,
      invitees: invitees.map((p) => ({
        name: p.fullName || p.email.replace(/@.*/, ""),
        joinedAt: p.createdAt.toISOString(),
        rewardCents: REFERRAL_REWARD_CENTS,
        status: rewardedEmails.has(p.email) ? "activo" : "pendiente",
      })),
      usedCode: usedEntry?.note?.replace("Código ", "") ?? null,
    })
  })
}

/** Aplica un código de invitación a una cuenta que aún no tiene uno (límite 5 intentos / 10 min). */
export async function applyInviteCodeAction(code: string): Promise<ActionResult> {
  return run(async () => {
    const parsed = inviteCodeSchema.safeParse(code)
    if (!parsed.success || !parsed.data) return fail("Ingresa un código válido.")
    const profile = await requireProfile()
    if (!rateLimit(`invite:${profile.id}`, 5, 10 * 60_000)) return fail("Demasiados intentos. Prueba más tarde.", "RATE_LIMIT")
    const result = await getDb().$transaction((tx) => applyInviteCodeTx(tx, profile.id, parsed.data))
    return result.ok ? ok(null) : fail(result.error ?? "No pudimos aplicar el código.")
  })
}

/** Registra la solicitud; el equipo la atiende (Ley 29733) y la cuenta queda marcada. */
export async function requestDataDeletionAction(): Promise<ActionResult> {
  return run(async () => {
    const profile = await requireProfile()
    const db = getDb()
    await db.profile.update({ where: { id: profile.id }, data: { deletionRequestedAt: new Date() } })
    await db.auditLog.create({ data: { actorId: profile.id, action: "perfil.solicitar_eliminacion", entity: "perfil", entityId: profile.id } })
    return ok(null)
  })
}

// ---------- Pedido fijo semanal ----------

const standingInclude = { items: true } as const

/** Pedido fijo del cliente con su lista de productos. */
export async function getStandingOrderAction(): Promise<ActionResult<StandingOrderDTO | null>> {
  return run(async () => {
    const profile = await requireProfile()
    const so = await getDb().standingOrder.findFirst({ where: { profileId: profile.id }, include: standingInclude })
    if (!so) return ok(null)
    return ok({
      isPaused: so.isPaused,
      districtSlug: so.districtSlug,
      addressLine: so.addressLine,
      reference: so.reference,
      skipDate: so.skipDate ? fromDbDate(so.skipDate).toISOString() : null,
      confirmedFor: so.confirmedFor ? fromDbDate(so.confirmedFor).toISOString() : null,
      items: so.items.map((i) => ({ productId: i.productId, mode: i.quantityMode === "KG" ? "kg" : "unit", value: i.quantity })),
    })
  })
}

/** Crea o reemplaza la lista del pedido fijo (valida cantidades contra el catálogo). */
export async function saveStandingOrderAction(input: SaveStandingOrderInput): Promise<ActionResult> {
  return run(async () => {
    const parsed = standingOrderSchema.safeParse(input)
    if (!parsed.success) return fail(firstIssue(parsed.error))
    const profile = await requireProfile()
    const db = getDb()
    const productIds = [...new Set(parsed.data.items.map((i) => i.productId))]
    const valid = new Set(
      (await db.product.findMany({ where: { id: { in: productIds }, isActive: true }, select: { id: true } })).map((p) => p.id),
    )
    const items = parsed.data.items.filter((i) => valid.has(i.productId))
    await db.$transaction(async (tx) => {
      const current = await tx.standingOrder.findFirst({ where: { profileId: profile.id } })
      const data = {
        districtSlug: parsed.data.districtSlug,
        addressLine: parsed.data.addressLine,
        reference: parsed.data.reference || null,
      }
      const so = current
        ? await tx.standingOrder.update({ where: { id: current.id }, data: { ...data, confirmedFor: null } })
        : await tx.standingOrder.create({ data: { ...data, profileId: profile.id } })
      await tx.standingOrderItem.deleteMany({ where: { standingOrderId: so.id } })
      await tx.standingOrderItem.createMany({
        data: items.map((i) => ({
          standingOrderId: so.id,
          productId: i.productId,
          quantityMode: i.mode === "kg" ? "KG" : "UNIT",
          quantity: i.value,
        })),
      })
    })
    return ok(null)
  })
}

/** Pausa, reanuda, salta la próxima semana, confirma o elimina el pedido fijo. */
export async function updateStandingOrderStateAction(
  change: "pause" | "resume" | "skip" | "unskip" | "confirm" | "delete",
): Promise<ActionResult> {
  return run(async () => {
    const profile = await requireProfile()
    const db = getDb()
    const so = await db.standingOrder.findFirst({ where: { profileId: profile.id } })
    if (!so) return fail("Aún no tienes un pedido fijo.")
    if (change === "delete") {
      await db.standingOrder.delete({ where: { id: so.id } })
      return ok(null)
    }
    const next = nextDeliveryDate(new Date(), await loadStoreSettings())
    const data =
      change === "pause"
        ? { isPaused: true }
        : change === "resume"
          ? { isPaused: false }
          : change === "skip"
            ? { skipDate: next }
            : change === "unskip"
              ? { skipDate: null }
              : { confirmedFor: next, skipDate: null }
    await db.standingOrder.update({ where: { id: so.id }, data })
    return ok(null)
  })
}

/** Valida un código antes del registro (sin sesión). */
export async function checkInviteCodeAction(code: string): Promise<ActionResult<{ rewardCents: number }>> {
  return run(async () => {
    const parsed = inviteCodeSchema.safeParse(code)
    if (!parsed.success || !parsed.data) return fail("Ingresa un código válido.")
    const { headers } = await import("next/headers")
    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local"
    if (!rateLimit(`invite-check:${ip}`, 20, 10 * 60_000)) return fail("Demasiados intentos. Prueba más tarde.", "RATE_LIMIT")
    const db = getDb()
    const referrer = await db.profile.findUnique({ where: { referralCode: parsed.data }, select: { id: true } })
    if (referrer) return ok({ rewardCents: REFERRAL_REWARD_CENTS })
    const inv = await db.invitation.findUnique({ where: { code: parsed.data } })
    const now = new Date()
    if (inv && (!inv.expiresAt || inv.expiresAt > now) && (inv.maxUses === null || inv.usedCount < inv.maxUses)) {
      return ok({ rewardCents: inv.rewardCents })
    }
    return fail("El código no existe o ya no está vigente.")
  })
}
