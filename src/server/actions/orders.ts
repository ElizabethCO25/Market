"use server"

/**
 * Server Actions de pedidos del cliente: listar, ver, registrar (recalcula todo en el servidor, idempotente,
 * correlativo diario), reportar un problema y cancelar antes del cierre.
 */

import { buildOrderDraft, draftErrorMessage, type PricingProduct } from "@/domain/checkout"
import { formatPEN } from "@/domain/money"
import { canTransition } from "@/domain/order-status"
import { formatOrderCode, orderDateKey } from "@/domain/order-code"
import { formatLimaDate, weekdayName } from "@/domain/schedule"
import { notifyOrderPlaced, notifyReferralReward } from "../notifications"
import { REFERRAL_REWARD_CENTS } from "@/domain/referral"
import { nextCutoff } from "@/domain/schedule"
import type { OrderEmailInput } from "@/emails/templates"
import { fieldErrors, firstIssue, incidentSchema, placeOrderSchema } from "@/features/schemas"
import type { ActionResult, OrderDTO, PlaceOrderInput, ReportIncidentInput } from "@/features/types"
import { Prisma } from "@/generated/prisma/client"
import { getDb } from "../db"
import { orderInclude, toOrderDTO } from "../order-mapper"
import { rateLimit } from "../rate-limit"
import { loadStoreSettings } from "../settings"
import { creditBalances, requireProfile } from "../viewer"
import { fail, ok, run } from "./run"

/** Pedidos del cliente actual, más recientes primero. */
export async function listOrdersAction(): Promise<ActionResult<OrderDTO[]>> {
  return run(async () => {
    const profile = await requireProfile()
    const orders = await getDb().order.findMany({
      where: { profileId: profile.id },
      include: orderInclude,
      orderBy: { createdAt: "desc" },
      take: 50,
    })
    return ok(orders.map(toOrderDTO))
  })
}

/** Un pedido del cliente actual por código (null si no existe o es de otra persona). */
export async function getOrderAction(code: string): Promise<ActionResult<OrderDTO | null>> {
  return run(async () => {
    const profile = await requireProfile()
    const order = await getDb().order.findFirst({
      where: { code: String(code).slice(0, 20), profileId: profile.id },
      include: orderInclude,
    })
    return ok(order ? toOrderDTO(order) : null)
  })
}

/**
 * Registra el pedido. El servidor es la fuente de verdad: recalcula precios, delivery, mínimo,
 * fecha de entrega y saldo a favor; el carrito solo aporta productos y cantidades.
 * Idempotente por `idempotencyKey`: reintentos o doble clic devuelven el mismo pedido.
 */
export async function placeOrderAction(input: PlaceOrderInput): Promise<ActionResult<{ code: string }>> {
  return run(async () => {
    const parsed = placeOrderSchema.safeParse(input)
    if (!parsed.success) return fail(firstIssue(parsed.error), JSON.stringify(fieldErrors(parsed.error)))
    const data = parsed.data
    const profile = await requireProfile()
    if (!rateLimit(`order:${profile.id}`, 5, 60_000)) {
      return fail("Demasiados intentos seguidos. Espera un minuto e inténtalo otra vez.", "RATE_LIMIT")
    }

    const db = getDb()
    const existing = await db.order.findUnique({ where: { idempotencyKey: data.idempotencyKey } })
    if (existing) {
      return existing.profileId === profile.id ? ok({ code: existing.code }) : fail("Solicitud inválida.")
    }

    const settings = await loadStoreSettings()
    const productRows = await db.product.findMany({
      where: { id: { in: data.items.map((i) => i.productId) }, isActive: true },
    })
    const products = new Map<string, PricingProduct>(productRows.map((p) => [p.id, p]))

    try {
      const placed = await db.$transaction(
        async (tx) => {
          const now = new Date()
          const balances = await creditBalances(tx, profile.id)
          const credits = {
            incidents: data.useCredits.incidents ? balances.incidents : 0,
            referrals: data.useCredits.referrals ? balances.referrals : 0,
          }
          const result = buildOrderDraft({
            items: data.items,
            products,
            settings,
            districtSlug: data.districtSlug,
            credits,
            now,
          })
          if (!result.ok) {
            const extra = result.error.code === "BELOW_MINIMUM" ? ` Te faltan ${formatPEN(result.error.missingCents)}.` : ""
            throw new DraftFailure(draftErrorMessage(result.error) + extra, result.error.code)
          }
          const { draft } = result

          // Correlativo diario atómico (P+YYMMDD-XXX).
          const dateKey = orderDateKey(now)
          const [{ valor }] = await tx.$queryRaw<{ valor: number }[]>`
            INSERT INTO contadores_pedido (fecha, valor) VALUES (${dateKey}, 1)
            ON CONFLICT (fecha) DO UPDATE SET valor = contadores_pedido.valor + 1
            RETURNING valor`
          const code = formatOrderCode(now, Number(valor))

          const isFirstOrder = (await tx.order.count({ where: { profileId: profile.id } })) === 0

          const order = await tx.order.create({
            data: {
              code,
              profileId: profile.id,
              idempotencyKey: data.idempotencyKey,
              deliveryDate: draft.deliveryDate,
              deliveryWindow: settings.deliveryWindow,
              districtSlug: draft.district.slug,
              districtName: draft.district.name,
              inZone: draft.district.inZone,
              addressLine: data.addressLine,
              addressReference: data.addressReference || null,
              contactName: data.contactName,
              contactPhone: data.contactPhone,
              notes: data.notes || null,
              subtotalCents: draft.totals.subtotalCents,
              promoSavingsCents: draft.totals.promoSavingsCents,
              deliveryFeeCents: draft.totals.deliveryFeeCents,
              creditsAppliedCents: draft.totals.creditsAppliedCents,
              totalCents: draft.totals.totalCents,
              advanceCents: draft.totals.advanceCents,
              balanceCents: draft.totals.balanceCents,
              termsAcceptedAt: now,
              lines: {
                create: draft.lines.map((l) => ({
                  productId: l.productId,
                  productName: l.productName,
                  unitShort: l.unitShort,
                  sellMode: l.sellMode,
                  quantityMode: l.mode === "kg" ? "KG" : "UNIT",
                  quantity: l.quantity,
                  estimatedGrams: l.estimatedGrams,
                  unitPriceCents: l.unitPriceCents,
                  compareAtPriceCents: l.compareAtPriceCents,
                  subtotalCents: l.subtotalCents,
                })),
              },
              events: { create: { toStatus: "RECIBIDO", actorId: profile.id, note: "Pedido registrado por el cliente" } },
            },
          })

          const usage = [
            { reason: "INCIDENCIA" as const, amount: draft.credits.incidents },
            { reason: "REFERIDO" as const, amount: draft.credits.referrals },
          ].filter((u) => u.amount > 0)
          if (usage.length) {
            await tx.creditEntry.createMany({
              data: usage.map((u) => ({
                profileId: profile.id,
                orderId: order.id,
                reason: u.reason,
                amountCents: -u.amount,
                note: `Aplicado al pedido ${code}`,
              })),
            })
          }

          // Beneficio para quien invitó: se acredita con el primer pedido de la persona invitada.
          let referrer: { id: string; email: string; emailOptOutAt: Date | null } | null = null
          if (isFirstOrder && profile.referredById) {
            await tx.creditEntry.create({
              data: {
                profileId: profile.referredById,
                reason: "REFERIDO",
                amountCents: REFERRAL_REWARD_CENTS,
                note: `Referido ${profile.email} · pedido ${code}`,
              },
            })
            referrer = await tx.profile.findUnique({ where: { id: profile.referredById }, select: { id: true, email: true, emailOptOutAt: true } })
          }

          await tx.profile.update({
            where: { id: profile.id },
            data: {
              fullName: profile.fullName ?? data.contactName,
              phone: profile.phone ?? data.contactPhone,
            },
          })

          if (data.saveAddress) {
            const same = await tx.address.findFirst({
              where: { profileId: profile.id, line1: data.addressLine, districtSlug: draft.district.slug },
            })
            if (!same) {
              const count = await tx.address.count({ where: { profileId: profile.id } })
              await tx.address.create({
                data: {
                  profileId: profile.id,
                  districtSlug: draft.district.slug,
                  line1: data.addressLine,
                  reference: data.addressReference || null,
                  label: count === 0 ? "Casa" : null,
                  isDefault: count === 0,
                },
              })
            }
          }

          await tx.auditLog.create({
            data: { actorId: profile.id, action: "pedido.crear", entity: "pedido", entityId: order.id, after: { code } },
          })
          return {
            code,
            referrer,
            mail: {
              code,
              deliveryLabel: `${weekdayName(settings.deliveryWeekday)} ${formatLimaDate(draft.deliveryDate)}`,
              deliveryWindow: settings.deliveryWindow,
              addressLine: data.addressLine,
              districtName: draft.district.name,
              lines: draft.lines.map((l) => ({
                name: l.productName,
                detail: `${String(l.quantity).replace(".", ",")} ${l.unitShort}`,
                subtotalCents: l.subtotalCents,
              })),
              subtotalCents: draft.totals.subtotalCents,
              deliveryFeeCents: draft.totals.deliveryFeeCents,
              incidentCreditCents: draft.credits.incidents,
              referralCreditCents: draft.credits.referrals,
              totalCents: draft.totals.totalCents,
              advanceCents: draft.totals.advanceCents,
              balanceCents: draft.totals.balanceCents,
              advancePercent: settings.advancePercent,
              settings,
            } satisfies OrderEmailInput,
          }
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable, timeout: 15_000 },
      )
      // Correos después del commit: si fallan, el pedido ya quedó registrado.
      await notifyOrderPlaced(profile, placed.mail)
      if (placed.referrer) await notifyReferralReward(placed.referrer, REFERRAL_REWARD_CENTS)
      return ok({ code: placed.code })
    } catch (error) {
      if (error instanceof DraftFailure) return fail(error.message, error.code)
      if (error instanceof Prisma.PrismaClientKnownRequestError && (error.code === "P2002" || error.code === "P2034")) {
        // Carrera con un reintento del mismo pedido o conflicto de serialización.
        const again = await db.order.findUnique({ where: { idempotencyKey: data.idempotencyKey } })
        if (again?.profileId === profile.id) return ok({ code: again.code })
        return fail("Hubo mucha actividad al mismo tiempo. Vuelve a intentarlo.", "RETRY")
      }
      throw error
    }
  })
}

class DraftFailure extends Error {
  constructor(
    message: string,
    readonly code: string,
  ) {
    super(message)
  }
}

/** Registra un "Reportar un problema" sobre un pedido propio (límite 5 / 10 min). */
export async function reportIncidentAction(input: ReportIncidentInput): Promise<ActionResult<{ number: number }>> {
  return run(async () => {
    const parsed = incidentSchema.safeParse(input)
    if (!parsed.success) return fail(firstIssue(parsed.error))
    const profile = await requireProfile()
    if (!rateLimit(`incident:${profile.id}`, 5, 10 * 60_000)) {
      return fail("Ya recibimos varios reportes seguidos. Escríbenos por WhatsApp si es urgente.", "RATE_LIMIT")
    }
    const db = getDb()
    const order = await db.order.findFirst({
      where: { code: parsed.data.orderCode, profileId: profile.id },
      include: { lines: { select: { id: true } } },
    })
    if (!order) return fail("No encontramos ese pedido en tu cuenta.")
    if (order.status === "CANCELADO") return fail("Este pedido fue cancelado.")
    const lineIds = new Set(order.lines.map((l) => l.id))
    const incident = await db.incident.create({
      data: {
        orderId: order.id,
        profileId: profile.id,
        type: parsed.data.type,
        preferredResolution: parsed.data.preferredResolution,
        description: parsed.data.description,
        affectedLineIds: parsed.data.affectedLineIds.filter((id) => lineIds.has(id)),
      },
    })
    return ok({ number: incident.number })
  })
}

/** Cancelación por el cliente: solo antes del cierre y mientras el pedido siga en "Recepcionado". */
export async function cancelOrderAction(code: string): Promise<ActionResult> {
  return run(async () => {
    const profile = await requireProfile()
    const db = getDb()
    const order = await db.order.findFirst({ where: { code: String(code).slice(0, 20), profileId: profile.id } })
    if (!order) return fail("No encontramos ese pedido en tu cuenta.")
    if (order.status !== "RECIBIDO" || !canTransition(order.status, "CANCELADO")) {
      return fail("Tu pedido ya está en proceso. Escríbenos por WhatsApp para cancelarlo.")
    }
    const settings = await loadStoreSettings()
    if (nextCutoff(order.createdAt, settings) <= new Date()) {
      return fail("El cierre semanal ya pasó. Escríbenos por WhatsApp para revisar tu caso.")
    }
    await db.$transaction(async (tx) => {
      await tx.order.update({ where: { id: order.id }, data: { status: "CANCELADO" } })
      await tx.orderEvent.create({
        data: { orderId: order.id, fromStatus: "RECIBIDO", toStatus: "CANCELADO", actorId: profile.id, note: "Cancelado por el cliente" },
      })
      // Devuelve el saldo a favor usado.
      const used = await tx.creditEntry.findMany({ where: { orderId: order.id, amountCents: { lt: 0 } } })
      if (used.length) {
        await tx.creditEntry.createMany({
          data: used.map((u) => ({
            profileId: profile.id,
            orderId: order.id,
            reason: u.reason,
            amountCents: -u.amountCents,
            note: `Devolución por cancelación ${order.code}`,
          })),
        })
      }
    })
    return ok(null)
  })
}
