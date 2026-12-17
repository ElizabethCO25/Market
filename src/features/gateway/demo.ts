"use client"

/**
 * Implementación demo de la puerta de datos: guarda cuentas, pedidos y reclamos en localStorage con las mismas
 * reglas del dominio. Se usa en la vista previa estática (GitHub Pages) sin servidor. Ver decisión 0007.
 */

import { buildOrderDraft, draftErrorMessage, type CreditBalances, type PricingProduct } from "@/domain/checkout"
import { complaintCounterKey, complaintDueDate, formatSheetNumber } from "@/domain/complaint"
import { formatPEN } from "@/domain/money"
import { formatOrderCode, orderDateKey } from "@/domain/order-code"
import { makeReferralCode, normalizeInviteCode, REFERRAL_REWARD_CENTS } from "@/domain/referral"
import { nextCutoff, nextDeliveryDate } from "@/domain/schedule"
import type { StoreSettings } from "@/domain/settings"
import type { Catalog } from "@/server/catalog"
import {
  addressSchema,
  complaintSchema,
  emailSchema,
  firstIssue,
  incidentSchema,
  passwordSchema,
  placeOrderSchema,
  profileSchema,
  signUpSchema,
  standingOrderSchema,
} from "../schemas"
import type { ActionResult, AddressDTO, ComplaintReceipt, OrderDTO, StandingOrderDTO } from "../types"
import type { Gateway } from "./types"

/**
 * Backend simulado en localStorage para la vista previa estática (sin servidor).
 * Replica las reglas del servidor reutilizando el mismo dominio y las mismas validaciones.
 * Nada sale del navegador. Las contraseñas se guardan como hash SHA-256 (solo demo).
 */

export const DEMO_EMAIL = "demo@market.pe"
/** Contraseña de la cuenta demo (solo vista previa estática). */
export const DEMO_PASSWORD = "demo1234"
/** Código de recuperación fijo del modo demo. */
export const DEMO_RECOVERY_CODE = "123456"
/** Código de invitación de ejemplo del modo demo. */
export const DEMO_INVITE_CODE = "MKT-SOFIA15"

interface DemoUser {
  id: string
  email: string
  passwordHash: string
  fullName: string | null
  phone: string | null
  referralCode: string
  referredBy: string | null
  usedCode: string | null
  deletionRequestedAt: string | null
  createdAt: string
}

interface DemoCredit {
  userId: string
  bucket: keyof CreditBalances
  amountCents: number
  orderCode: string | null
  note: string
}

interface DemoDb {
  version: 1
  sessionUserId: string | null
  recoveryEmail: string | null
  users: DemoUser[]
  addresses: (AddressDTO & { userId: string })[]
  orders: (OrderDTO & { userId: string; idempotencyKey: string })[]
  credits: DemoCredit[]
  standing: (StandingOrderDTO & { userId: string })[]
  counters: Record<string, number>
  incidentSeq: number
  invitees: { referrerId: string; name: string; joinedAt: string; status: "activo" | "pendiente" }[]
}

const KEY = "market-demo-v1"
const ok = <T>(data: T): ActionResult<T> => ({ ok: true, data })
const fail = <T = never>(error: string, code?: string): ActionResult<T> => ({ ok: false, error, code })
const AUTH_FAIL = fail("Tu sesión expiró. Vuelve a iniciar sesión.", "AUTH")
const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms))

async function sha256(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text)
  const digest = await crypto.subtle.digest("SHA-256", bytes)
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("")
}

function load(): DemoDb | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as DemoDb) : null
  } catch {
    return null
  }
}

function save(db: DemoDb) {
  localStorage.setItem(KEY, JSON.stringify(db))
}

function balances(db: DemoDb, userId: string): CreditBalances {
  const b: CreditBalances = { incidents: 0, referrals: 0 }
  for (const c of db.credits) if (c.userId === userId) b[c.bucket] += c.amountCents
  return { incidents: Math.max(0, b.incidents), referrals: Math.max(0, b.referrals) }
}

const days = (n: number) => n * 24 * 60 * 60 * 1000

/** Datos de ejemplo: una clienta con historial para recorrer todas las pantallas. */
async function seed(settings: StoreSettings, catalog: Catalog): Promise<DemoDb> {
  const now = new Date()
  const id = "demo-user-lucia"
  const find = (slug: string) => catalog.products.find((p) => p.slug === slug)
  const line = (slug: string, mode: "kg" | "unit", quantity: number, actualGrams: number | null = null) => {
    const p = find(slug)!
    const grams = mode === "kg" ? quantity : p.sellMode === "BOTH" ? quantity * p.unitWeightGrams : null
    const subtotal = p.sellMode === "UNIT" ? p.priceCents * quantity : Math.round((p.priceCents * (grams ?? 0)) / 1000)
    const regular = p.compareAtPriceCents
      ? p.sellMode === "UNIT"
        ? p.compareAtPriceCents * quantity
        : Math.round((p.compareAtPriceCents * (grams ?? 0)) / 1000)
      : null
    return {
      id: `${slug}-${quantity}`,
      productId: p.id,
      productName: p.name,
      unitShort: p.unitShort,
      sellMode: p.sellMode,
      mode,
      quantity,
      estimatedGrams: grams,
      unitPriceCents: p.priceCents,
      compareAtPriceCents: p.compareAtPriceCents,
      subtotalCents: subtotal,
      regularSubtotalCents: regular,
      actualGrams,
      actualSubtotalCents: actualGrams ? Math.round((p.priceCents * actualGrams) / 1000) : null,
    }
  }
  const makeOrder = (
    code: string,
    createdAt: Date,
    status: OrderDTO["status"],
    lines: ReturnType<typeof line>[],
    eventsAt: Date[],
  ): DemoDb["orders"][number] => {
    const subtotal = lines.reduce((a, l) => a + l.subtotalCents, 0)
    const savings = lines.reduce((a, l) => a + Math.max(0, (l.regularSubtotalCents ?? l.subtotalCents) - l.subtotalCents), 0)
    const fee = subtotal >= settings.freeShippingThresholdCents ? 0 : settings.deliveryFeeCents
    const total = subtotal + fee
    const advance = Math.round((total * settings.advancePercent) / 100)
    const statuses: OrderDTO["status"][] = ["RECIBIDO", "ADELANTO_CONFIRMADO", "EN_PREPARACION", "EN_CAMINO", "ENTREGADO"]
    return {
      userId: id,
      idempotencyKey: crypto.randomUUID(),
      id: crypto.randomUUID(),
      code,
      status,
      createdAt: createdAt.toISOString(),
      deliveryDate: nextDeliveryDate(createdAt, settings).toISOString(),
      deliveryWindow: settings.deliveryWindow,
      districtSlug: "miraflores",
      districtName: "Miraflores",
      addressLine: "Av. Benavides 1240, Dpto. 402",
      addressReference: "Frente al parque",
      contactName: "Lucía Paredes",
      contactPhone: "987654321",
      notes: null,
      subtotalCents: subtotal,
      promoSavingsCents: savings,
      deliveryFeeCents: fee,
      credits: { incidents: 0, referrals: 0 },
      totalCents: total,
      advanceCents: advance,
      balanceCents: total - advance,
      finalTotalCents: status === "ENTREGADO" ? total + 45 : null,
      advancePaidCents: status === "RECIBIDO" ? 0 : advance,
      lines: lines.map(({ regularSubtotalCents: _r, ...l }) => l),
      events: eventsAt.map((at, i) => ({ status: statuses[i], at: at.toISOString(), note: null })),
      incidents: [],
    }
  }
  const lastWeek = new Date(now.getTime() - days(8))
  const thisWeek = new Date(now.getTime() - days(1))
  const delivered = makeOrder(
    formatOrderCode(lastWeek, 4),
    lastWeek,
    "ENTREGADO",
    [line("palta-fuerte", "kg", 1000, 1040), line("tomate-italiano", "kg", 1000), line("fresa-seleccionada", "kg", 1000), line("culantro-fresco", "unit", 2)],
    [lastWeek, new Date(lastWeek.getTime() + 25 * 60000), new Date(lastWeek.getTime() + days(2)), new Date(lastWeek.getTime() + days(3)), new Date(lastWeek.getTime() + days(3) + 3 * 3600000)],
  )
  const current = makeOrder(
    formatOrderCode(thisWeek, 1),
    thisWeek,
    "ADELANTO_CONFIRMADO",
    [line("palta-fuerte", "kg", 1500), line("tomate-italiano", "kg", 1000), line("fresa-seleccionada", "kg", 1000), line("lechuga-seda", "unit", 2)],
    [thisWeek, new Date(thisWeek.getTime() + 25 * 60000)],
  )
  return {
    version: 1,
    sessionUserId: null,
    recoveryEmail: null,
    users: [
      {
        id,
        email: DEMO_EMAIL,
        passwordHash: await sha256(DEMO_PASSWORD),
        fullName: "Lucía Paredes",
        phone: "987654321",
        referralCode: "MKT-LUCIA15",
        referredBy: null,
        usedCode: null,
        deletionRequestedAt: null,
        createdAt: new Date(now.getTime() - days(30)).toISOString(),
      },
      {
        id: "demo-user-sofia",
        email: "sofia@market.pe",
        passwordHash: await sha256(crypto.randomUUID()),
        fullName: "Sofía Vargas",
        phone: null,
        referralCode: DEMO_INVITE_CODE,
        referredBy: null,
        usedCode: null,
        deletionRequestedAt: null,
        createdAt: new Date(now.getTime() - days(40)).toISOString(),
      },
    ],
    addresses: [
      { userId: id, id: "demo-address-1", label: "Casa", districtSlug: "miraflores", line1: "Av. Benavides 1240, Dpto. 402", reference: "Frente al parque", isDefault: true },
    ],
    orders: [current, delivered],
    credits: [
      { userId: id, bucket: "incidents", amountCents: 1250, orderCode: delivered.code, note: "Crédito por incidencia" },
      { userId: id, bucket: "referrals", amountCents: 1500, orderCode: null, note: "Referido Sofía Vargas" },
    ],
    standing: [
      {
        userId: id,
        isPaused: false,
        districtSlug: "miraflores",
        addressLine: "Av. Benavides 1240, Dpto. 402",
        reference: "Frente al parque",
        skipDate: null,
        confirmedFor: null,
        items: [
          { productId: find("palta-fuerte")!.id, mode: "kg", value: 1500 },
          { productId: find("tomate-italiano")!.id, mode: "kg", value: 1000 },
          { productId: find("fresa-seleccionada")!.id, mode: "kg", value: 1000 },
        ],
      },
    ],
    counters: { [orderDateKey(thisWeek)]: 1, [orderDateKey(lastWeek)]: 4 },
    incidentSeq: 11,
    invitees: [
      { referrerId: id, name: "Sofía Vargas", joinedAt: new Date(now.getTime() - days(3)).toISOString(), status: "activo" },
      { referrerId: id, name: "Carlos Mendoza", joinedAt: new Date(now.getTime() - days(9)).toISOString(), status: "pendiente" },
    ],
  }
}

/** Crea la puerta de datos demo sobre localStorage, con el catálogo y la configuración vigentes. */
export function createDemoGateway(getContext: () => { catalog: Catalog; settings: StoreSettings }): Gateway {
  let cache: DemoDb | null = null

  async function db(): Promise<DemoDb> {
    if (cache) return cache
    const stored = load()
    if (stored?.version === 1) {
      cache = stored
      return stored
    }
    const { catalog, settings } = getContext()
    cache = await seed(settings, catalog)
    save(cache)
    return cache
  }

  async function mutate<T>(fn: (d: DemoDb) => T | Promise<T>): Promise<T> {
    const d = await db()
    const result = await fn(d)
    save(d)
    return result
  }

  async function me(): Promise<DemoUser | null> {
    const d = await db()
    return d.users.find((u) => u.id === d.sessionUserId) ?? null
  }

  function pricingProducts(): Map<string, PricingProduct> {
    return new Map(getContext().catalog.products.map((p) => [p.id, p]))
  }

  function applyCode(d: DemoDb, user: DemoUser, raw: string): ActionResult {
    const code = normalizeInviteCode(raw)
    if (user.usedCode) return fail("Ya usaste un código de invitación.")
    const referrer = d.users.find((u) => u.referralCode === code)
    if (!referrer) return fail("El código no existe o ya no está vigente.")
    if (referrer.id === user.id) return fail("No puedes usar tu propio código.")
    user.referredBy = referrer.id
    user.usedCode = code
    d.credits.push({ userId: user.id, bucket: "referrals", amountCents: REFERRAL_REWARD_CENTS, orderCode: null, note: `Código ${code}` })
    d.invitees.push({ referrerId: referrer.id, name: user.fullName || user.email.replace(/@.*/, ""), joinedAt: new Date().toISOString(), status: "pendiente" })
    return ok(null)
  }

  return {
    mode: "demo",
    async getViewer() {
      const u = await me()
      if (!u) return null
      const d = await db()
      const address = d.addresses.find((a) => a.userId === u.id && a.isDefault) ?? d.addresses.find((a) => a.userId === u.id)
      return {
        id: u.id,
        email: u.email,
        fullName: u.fullName,
        phone: u.phone,
        referralCode: u.referralCode,
        credits: balances(d, u.id),
        districtSlug: address?.districtSlug ?? null,
        deletionRequestedAt: u.deletionRequestedAt,
      }
    },
    async signIn(email, password) {
      await wait()
      const e = emailSchema.safeParse(email)
      if (!e.success) return fail(firstIssue(e.error))
      const hash = await sha256(password)
      return mutate((d) => {
        const u = d.users.find((x) => x.email === e.data && x.passwordHash === hash)
        if (!u) return fail("Correo o contraseña incorrectos.")
        d.sessionUserId = u.id
        return ok(null)
      })
    },
    async signUp(input) {
      await wait()
      const parsed = signUpSchema.safeParse(input)
      if (!parsed.success) return fail(firstIssue(parsed.error))
      const hash = await sha256(parsed.data.password)
      return mutate((d) => {
        if (d.users.some((u) => u.email === parsed.data.email)) {
          return fail("Ya existe una cuenta con ese correo. Inicia sesión o recupera tu contraseña.")
        }
        if (parsed.data.inviteCode && !d.users.some((u) => u.referralCode === parsed.data.inviteCode)) {
          return fail("El código no existe o ya no está vigente.")
        }
        const user: DemoUser = {
          id: crypto.randomUUID(),
          email: parsed.data.email,
          passwordHash: hash,
          fullName: null,
          phone: null,
          referralCode: makeReferralCode(parsed.data.email),
          referredBy: null,
          usedCode: null,
          deletionRequestedAt: null,
          createdAt: new Date().toISOString(),
        }
        d.users.push(user)
        if (parsed.data.inviteCode) applyCode(d, user, parsed.data.inviteCode)
        d.sessionUserId = user.id
        return ok({ needsVerification: false })
      })
    },
    async signInWithGoogle() {
      await wait()
      // En la vista previa no hay Google real: se ingresa con la cuenta demo.
      return mutate((d) => {
        d.sessionUserId = d.users.find((u) => u.email === DEMO_EMAIL)?.id ?? null
        return ok(null)
      })
    },
    async signOut() {
      await mutate((d) => {
        d.sessionUserId = null
      })
    },
    async sendRecoveryCode(email) {
      await wait()
      const e = emailSchema.safeParse(email)
      if (!e.success) return fail(firstIssue(e.error))
      return mutate((d) => {
        d.recoveryEmail = e.data
        return ok(null)
      })
    },
    async verifyRecoveryCode(email, code) {
      await wait()
      return mutate((d) => {
        const u = d.users.find((x) => x.email === email.trim().toLowerCase())
        if (!u || d.recoveryEmail !== u.email || code !== DEMO_RECOVERY_CODE) {
          return fail("El código venció o no es correcto. Pide uno nuevo.")
        }
        d.sessionUserId = u.id
        return ok(null)
      })
    },
    async updatePassword(password) {
      const p = passwordSchema.safeParse(password)
      if (!p.success) return fail(firstIssue(p.error))
      const hash = await sha256(p.data)
      return mutate((d) => {
        const u = d.users.find((x) => x.id === d.sessionUserId)
        if (!u) return AUTH_FAIL
        u.passwordHash = hash
        d.recoveryEmail = null
        return ok(null)
      })
    },
    async checkInviteCode(code) {
      const d = await db()
      return d.users.some((u) => u.referralCode === normalizeInviteCode(code))
        ? ok({ rewardCents: REFERRAL_REWARD_CENTS })
        : fail("El código no existe o ya no está vigente.")
    },

    async updateProfile(input) {
      const parsed = profileSchema.safeParse(input)
      if (!parsed.success) return fail(firstIssue(parsed.error))
      return mutate((d) => {
        const u = d.users.find((x) => x.id === d.sessionUserId)
        if (!u) return AUTH_FAIL
        Object.assign(u, parsed.data)
        return ok(null)
      })
    },
    async listAddresses() {
      const u = await me()
      if (!u) return AUTH_FAIL
      const d = await db()
      return ok(d.addresses.filter((a) => a.userId === u.id).sort((a, b) => Number(b.isDefault) - Number(a.isDefault)))
    },
    async saveAddress(input) {
      const parsed = addressSchema.safeParse(input)
      if (!parsed.success) return fail(firstIssue(parsed.error))
      return mutate((d) => {
        const uid = d.sessionUserId
        if (!uid) return AUTH_FAIL
        const mine = d.addresses.filter((a) => a.userId === uid)
        const isDefault = parsed.data.isDefault || mine.length === 0
        if (isDefault) mine.forEach((a) => (a.isDefault = false))
        const data = { ...parsed.data, label: parsed.data.label || null, reference: parsed.data.reference || null, isDefault }
        const existing = parsed.data.id ? mine.find((a) => a.id === parsed.data.id) : undefined
        if (existing) Object.assign(existing, data)
        else d.addresses.push({ ...data, id: crypto.randomUUID(), userId: uid })
        if (!d.addresses.some((a) => a.userId === uid && a.isDefault)) {
          const first = d.addresses.find((a) => a.userId === uid)
          if (first) first.isDefault = true
        }
        return ok(null)
      })
    },
    async deleteAddress(id) {
      return mutate((d) => {
        d.addresses = d.addresses.filter((a) => !(a.id === id && a.userId === d.sessionUserId))
        return ok(null)
      })
    },
    async getReferrals() {
      const u = await me()
      if (!u) return AUTH_FAIL
      const d = await db()
      return ok({
        code: u.referralCode,
        rewardCents: REFERRAL_REWARD_CENTS,
        credits: balances(d, u.id),
        invitees: d.invitees
          .filter((i) => i.referrerId === u.id)
          .map((i) => ({ name: i.name, joinedAt: i.joinedAt, status: i.status, rewardCents: REFERRAL_REWARD_CENTS })),
        usedCode: u.usedCode,
      })
    },
    async applyInviteCode(code) {
      await wait()
      return mutate((d) => {
        const u = d.users.find((x) => x.id === d.sessionUserId)
        if (!u) return AUTH_FAIL
        return applyCode(d, u, code)
      })
    },
    async requestDataDeletion() {
      return mutate((d) => {
        const u = d.users.find((x) => x.id === d.sessionUserId)
        if (!u) return AUTH_FAIL
        u.deletionRequestedAt = new Date().toISOString()
        return ok(null)
      })
    },

    async listOrders() {
      const u = await me()
      if (!u) return AUTH_FAIL
      const d = await db()
      return ok(
        d.orders
          .filter((o) => o.userId === u.id)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .map(({ userId: _u, idempotencyKey: _k, ...o }) => o),
      )
    },
    async getOrder(code) {
      const u = await me()
      if (!u) return AUTH_FAIL
      const o = (await db()).orders.find((x) => x.code === code && x.userId === u.id)
      if (!o) return ok(null)
      const { userId: _u, idempotencyKey: _k, ...dto } = o
      return ok(dto)
    },
    async placeOrder(input) {
      await wait(500)
      const parsed = placeOrderSchema.safeParse(input)
      if (!parsed.success) return fail(firstIssue(parsed.error))
      const data = parsed.data
      const { settings } = getContext()
      return mutate((d) => {
        const user = d.users.find((x) => x.id === d.sessionUserId)
        if (!user) return AUTH_FAIL
        const existing = d.orders.find((o) => o.idempotencyKey === data.idempotencyKey)
        if (existing) return ok({ code: existing.code })
        const now = new Date()
        const result = buildOrderDraft({
          items: data.items,
          products: pricingProducts(),
          settings,
          districtSlug: data.districtSlug,
          credits: {
            incidents: data.useCredits.incidents ? balances(d, user.id).incidents : 0,
            referrals: data.useCredits.referrals ? balances(d, user.id).referrals : 0,
          },
          now,
        })
        if (!result.ok) {
          const extra = result.error.code === "BELOW_MINIMUM" ? ` Te faltan ${formatPEN(result.error.missingCents)}.` : ""
          return fail(draftErrorMessage(result.error) + extra, result.error.code)
        }
        const { draft } = result
        const key = orderDateKey(now)
        d.counters[key] = (d.counters[key] ?? 0) + 1
        const code = formatOrderCode(now, d.counters[key])
        const isFirst = !d.orders.some((o) => o.userId === user.id)
        d.orders.push({
          userId: user.id,
          idempotencyKey: data.idempotencyKey,
          id: crypto.randomUUID(),
          code,
          status: "RECIBIDO",
          createdAt: now.toISOString(),
          deliveryDate: draft.deliveryDate.toISOString(),
          deliveryWindow: settings.deliveryWindow,
          districtSlug: draft.district.slug,
          districtName: draft.district.name,
          addressLine: data.addressLine,
          addressReference: data.addressReference || null,
          contactName: data.contactName,
          contactPhone: data.contactPhone,
          notes: data.notes || null,
          subtotalCents: draft.totals.subtotalCents,
          promoSavingsCents: draft.totals.promoSavingsCents,
          deliveryFeeCents: draft.totals.deliveryFeeCents,
          credits: draft.credits,
          totalCents: draft.totals.totalCents,
          advanceCents: draft.totals.advanceCents,
          balanceCents: draft.totals.balanceCents,
          finalTotalCents: null,
          advancePaidCents: 0,
          lines: draft.lines.map((l, i) => ({
            id: `${code}-${i}`,
            productId: l.productId,
            productName: l.productName,
            unitShort: l.unitShort,
            sellMode: l.sellMode,
            mode: l.mode,
            quantity: l.quantity,
            estimatedGrams: l.estimatedGrams,
            unitPriceCents: l.unitPriceCents,
            compareAtPriceCents: l.compareAtPriceCents,
            subtotalCents: l.subtotalCents,
            actualGrams: null,
            actualSubtotalCents: null,
          })),
          events: [{ status: "RECIBIDO", at: now.toISOString(), note: null }],
          incidents: [],
        })
        for (const bucket of ["incidents", "referrals"] as const) {
          if (draft.credits[bucket] > 0) {
            d.credits.push({ userId: user.id, bucket, amountCents: -draft.credits[bucket], orderCode: code, note: `Aplicado al pedido ${code}` })
          }
        }
        if (isFirst && user.referredBy) {
          d.credits.push({ userId: user.referredBy, bucket: "referrals", amountCents: REFERRAL_REWARD_CENTS, orderCode: code, note: `Referido ${user.email}` })
          const invitee = d.invitees.find((i) => i.referrerId === user.referredBy && i.status === "pendiente")
          if (invitee) invitee.status = "activo"
        }
        user.fullName ??= data.contactName
        user.phone ??= data.contactPhone
        if (data.saveAddress && !d.addresses.some((a) => a.userId === user.id && a.line1 === data.addressLine)) {
          const first = !d.addresses.some((a) => a.userId === user.id)
          d.addresses.push({
            id: crypto.randomUUID(),
            userId: user.id,
            label: first ? "Casa" : null,
            districtSlug: draft.district.slug,
            line1: data.addressLine,
            reference: data.addressReference || null,
            isDefault: first,
          })
        }
        return ok({ code })
      })
    },
    async cancelOrder(code) {
      const { settings } = getContext()
      return mutate((d) => {
        const o = d.orders.find((x) => x.code === code && x.userId === d.sessionUserId)
        if (!o) return fail("No encontramos ese pedido en tu cuenta.")
        if (o.status !== "RECIBIDO") return fail("Tu pedido ya está en proceso. Escríbenos por WhatsApp para cancelarlo.")
        if (nextCutoff(new Date(o.createdAt), settings) <= new Date()) {
          return fail("El cierre semanal ya pasó. Escríbenos por WhatsApp para revisar tu caso.")
        }
        o.status = "CANCELADO"
        o.events.push({ status: "CANCELADO", at: new Date().toISOString(), note: "Cancelado por el cliente" })
        for (const bucket of ["incidents", "referrals"] as const) {
          if (o.credits[bucket] > 0) {
            d.credits.push({ userId: o.userId, bucket, amountCents: o.credits[bucket], orderCode: code, note: `Devolución ${code}` })
          }
        }
        return ok(null)
      })
    },
    async reportIncident(input) {
      await wait()
      const parsed = incidentSchema.safeParse(input)
      if (!parsed.success) return fail(firstIssue(parsed.error))
      return mutate((d) => {
        const o = d.orders.find((x) => x.code === parsed.data.orderCode && x.userId === d.sessionUserId)
        if (!o) return fail("No encontramos ese pedido en tu cuenta.")
        d.incidentSeq += 1
        o.incidents.unshift({
          number: d.incidentSeq,
          type: parsed.data.type,
          preferredResolution: parsed.data.preferredResolution,
          status: "ABIERTA",
          description: parsed.data.description,
          affectedLineIds: parsed.data.affectedLineIds,
          createdAt: new Date().toISOString(),
        })
        return ok({ number: d.incidentSeq })
      })
    },

    async getStandingOrder() {
      const u = await me()
      if (!u) return AUTH_FAIL
      const so = (await db()).standing.find((s) => s.userId === u.id)
      if (!so) return ok(null)
      const { userId: _u, ...dto } = so
      return ok(dto)
    },
    async saveStandingOrder(input) {
      const parsed = standingOrderSchema.safeParse(input)
      if (!parsed.success) return fail(firstIssue(parsed.error))
      return mutate((d) => {
        const uid = d.sessionUserId
        if (!uid) return AUTH_FAIL
        const current = d.standing.find((s) => s.userId === uid)
        const data = { ...parsed.data, reference: parsed.data.reference || null, confirmedFor: null }
        if (current) Object.assign(current, data)
        else d.standing.push({ ...data, userId: uid, isPaused: false, skipDate: null })
        return ok(null)
      })
    },
    async updateStandingOrder(change) {
      const next = nextDeliveryDate(new Date(), getContext().settings).toISOString()
      return mutate((d) => {
        const so = d.standing.find((s) => s.userId === d.sessionUserId)
        if (!so) return fail("Aún no tienes un pedido fijo.")
        if (change === "delete") d.standing = d.standing.filter((s) => s !== so)
        else if (change === "pause") so.isPaused = true
        else if (change === "resume") so.isPaused = false
        else if (change === "skip") so.skipDate = next
        else if (change === "unskip") so.skipDate = null
        else {
          so.confirmedFor = next
          so.skipDate = null
        }
        return ok(null)
      })
    },

    async submitComplaint(input) {
      await wait(400)
      const parsed = complaintSchema.safeParse(input)
      if (!parsed.success) return fail(firstIssue(parsed.error))
      return mutate((d) => {
        const now = new Date()
        const key = complaintCounterKey(now)
        d.counters[key] = (d.counters[key] ?? 3) + 1
        const receipt: ComplaintReceipt = {
          ...input,
          ...parsed.data,
          sheetNumber: formatSheetNumber(now, d.counters[key]),
          createdAt: now.toISOString(),
          dueAt: complaintDueDate(now).toISOString(),
        }
        return ok(receipt)
      })
    },
  }
}
