/** Conversión de pedidos de Prisma al DTO que consume la UI del cliente. */

import "server-only"
import { fromDbDate } from "@/domain/schedule"
import type { OrderDTO } from "@/features/types"
import type { Prisma } from "@/generated/prisma/client"

/** Relaciones que se cargan junto al pedido para armar el DTO. */
export const orderInclude = {
  lines: { orderBy: { productName: "asc" } },
  events: { orderBy: { createdAt: "asc" } },
  incidents: { orderBy: { createdAt: "desc" } },
  credits: true,
  payments: true,
} satisfies Prisma.OrderInclude

type OrderWithRelations = Prisma.OrderGetPayload<{ include: typeof orderInclude }>

/** Convierte un pedido de Prisma en el DTO del cliente (montos en céntimos, fechas ISO). */
export function toOrderDTO(o: OrderWithRelations): OrderDTO {
  const used = (reason: "REFERIDO" | "OTHER") =>
    -o.credits
      .filter((c) => c.amountCents < 0 && (reason === "REFERIDO" ? c.reason === "REFERIDO" : c.reason !== "REFERIDO"))
      .reduce((acc, c) => acc + c.amountCents, 0)
  return {
    id: o.id,
    code: o.code,
    status: o.status,
    createdAt: o.createdAt.toISOString(),
    deliveryDate: fromDbDate(o.deliveryDate).toISOString(),
    deliveryWindow: o.deliveryWindow,
    districtSlug: o.districtSlug,
    districtName: o.districtName,
    addressLine: o.addressLine,
    addressReference: o.addressReference,
    contactName: o.contactName,
    contactPhone: o.contactPhone,
    notes: o.notes,
    subtotalCents: o.subtotalCents,
    promoSavingsCents: o.promoSavingsCents,
    deliveryFeeCents: o.deliveryFeeCents,
    credits: { incidents: used("OTHER"), referrals: used("REFERIDO") },
    totalCents: o.totalCents,
    advanceCents: o.advanceCents,
    balanceCents: o.balanceCents,
    finalTotalCents: o.finalTotalCents,
    advancePaidCents: o.payments.filter((p) => p.kind === "ADELANTO").reduce((a, p) => a + p.amountCents, 0),
    lines: o.lines.map((l) => ({
      id: l.id,
      productId: l.productId,
      productName: l.productName,
      unitShort: l.unitShort,
      sellMode: l.sellMode,
      mode: l.quantityMode === "KG" ? "kg" : "unit",
      quantity: l.quantity,
      estimatedGrams: l.estimatedGrams,
      unitPriceCents: l.unitPriceCents,
      compareAtPriceCents: l.compareAtPriceCents,
      subtotalCents: l.subtotalCents,
      actualGrams: l.actualGrams,
      actualSubtotalCents: l.actualSubtotalCents,
    })),
    events: o.events.map((e) => ({ status: e.toStatus, at: e.createdAt.toISOString(), note: e.note })),
    incidents: o.incidents.map((i) => ({
      number: i.number,
      type: i.type,
      preferredResolution: i.preferredResolution,
      status: i.status,
      description: i.description,
      affectedLineIds: i.affectedLineIds,
      createdAt: i.createdAt.toISOString(),
    })),
  }
}
