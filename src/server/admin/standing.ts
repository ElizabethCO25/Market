/** Generación semanal de pedidos a partir de los pedidos fijos (cron del sábado y botón del panel). Ver decisión 0009. */

import "server-only"
import { buildOrderDraft, draftErrorMessage, type PricingProduct } from "@/domain/checkout"
import { formatOrderCode, orderDateKey } from "@/domain/order-code"
import { dbDateFromKey, limaDateKey, nextDeliveryDate } from "@/domain/schedule"
import { getDb } from "../db"
import { loadStoreSettings } from "../settings"

export interface StandingRunResult {
  deliveryDate: string
  created: string[]
  skipped: { standingId: string; customer: string; reason: string }[]
}

/**
 * Convierte los pedidos fijos activos en pedidos de la próxima entrega.
 * Regla: si el cliente no respondió antes del cierre, se confirma con su lista vigente, salvo
 * que esté pausado o haya elegido "Saltar esta semana". Idempotente por pedido fijo y fecha.
 * Los productos agotados se omiten; si el pedido queda bajo el mínimo, no se genera.
 * El saldo a favor no se aplica automáticamente (se coordina por WhatsApp).
 */
export async function generateStandingOrders(now: Date, actorId: string | null): Promise<StandingRunResult> {
  const db = getDb()
  const settings = await loadStoreSettings()
  // Se ejecuta en el cierre: la entrega objetivo es la del ciclo que acaba de cerrar.
  const target = nextDeliveryDate(new Date(now.getTime() - 60 * 60 * 1000), settings)
  const key = limaDateKey(target)
  const deliveryDate = dbDateFromKey(key)
  const result: StandingRunResult = { deliveryDate: key, created: [], skipped: [] }

  const standing = await db.standingOrder.findMany({
    where: { isPaused: false },
    include: { items: true, profile: true },
  })
  const products = new Map<string, PricingProduct>(
    (await db.product.findMany({ where: { isActive: true } })).map((p) => [p.id, p]),
  )

  for (const so of standing) {
    const customer = so.profile.fullName ?? so.profile.email
    if (so.skipDate && so.skipDate.getTime() === deliveryDate.getTime()) {
      result.skipped.push({ standingId: so.id, customer, reason: "Saltó esta semana" })
      continue
    }
    if (!so.profile.phone) {
      result.skipped.push({ standingId: so.id, customer, reason: "Sin celular de contacto" })
      continue
    }
    const idempotencyKey = `fijo:${so.id}:${key}`
    if (await db.order.findUnique({ where: { idempotencyKey }, select: { id: true } })) continue

    const items = so.items
      .filter((i) => products.get(i.productId)?.isAvailable)
      .map((i) => ({ productId: i.productId, mode: i.quantityMode === "KG" ? ("kg" as const) : ("unit" as const), value: i.quantity }))
    const draftResult = buildOrderDraft({ items, products, settings, districtSlug: so.districtSlug, now })
    if (!draftResult.ok) {
      result.skipped.push({ standingId: so.id, customer, reason: draftErrorMessage(draftResult.error) })
      continue
    }
    const { draft } = draftResult
    const omitted = so.items.length - items.length

    const code = await db.$transaction(async (tx) => {
      const [{ valor }] = await tx.$queryRaw<{ valor: number }[]>`
        INSERT INTO contadores_pedido (fecha, valor) VALUES (${orderDateKey(now)}, 1)
        ON CONFLICT (fecha) DO UPDATE SET valor = contadores_pedido.valor + 1
        RETURNING valor`
      const code = formatOrderCode(now, Number(valor))
      const order = await tx.order.create({
        data: {
          code,
          profileId: so.profileId,
          idempotencyKey,
          deliveryDate,
          deliveryWindow: settings.deliveryWindow,
          districtSlug: draft.district.slug,
          districtName: draft.district.name,
          inZone: draft.district.inZone,
          addressLine: so.addressLine,
          addressReference: so.reference,
          contactName: so.profile.fullName ?? so.profile.email,
          contactPhone: so.profile.phone!,
          notes: omitted ? `Pedido fijo: ${omitted} producto(s) agotado(s) no incluidos.` : "Pedido fijo semanal",
          subtotalCents: draft.totals.subtotalCents,
          promoSavingsCents: draft.totals.promoSavingsCents,
          deliveryFeeCents: draft.totals.deliveryFeeCents,
          creditsAppliedCents: 0,
          totalCents: draft.totals.totalCents,
          advanceCents: draft.totals.advanceCents,
          balanceCents: draft.totals.balanceCents,
          termsAcceptedAt: so.createdAt,
          standingOrderId: so.id,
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
          events: { create: { toStatus: "RECIBIDO", actorId, note: "Generado desde el pedido fijo semanal" } },
        },
      })
      await tx.auditLog.create({
        data: { actorId, action: "pedido.crear", entity: "pedido", entityId: order.id, after: { code, origen: "pedido_fijo" } },
      })
      return code
    })
    result.created.push(code)
  }
  return result
}
