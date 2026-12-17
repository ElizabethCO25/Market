/** GET /panel/exportar: exporta pedidos a CSV (solo administración; queda auditado). */

import { ORDER_STATUS_LABEL } from "@/domain/order-status"
import { dbDateFromKey, formatLimaDateTime } from "@/domain/schedule"
import { getDb, isDemoMode } from "@/server/db"
import { getStaffSession } from "@/server/staff"

const cents = (c: number | null) => (c === null ? "" : (c / 100).toFixed(2).replace(".", ","))
const cell = (v: string) => (/[";\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)

/** Exporta los pedidos de una fecha de entrega en CSV (solo administración, con MFA). */
export async function GET(request: Request) {
  if (isDemoMode) return new Response("Sin base de datos", { status: 503 })
  const state = await getStaffSession()
  if (state.step !== "ready" || state.staff.role !== "ADMINISTRADORA") return new Response("No autorizado", { status: 401 })
  const fecha = new URL(request.url).searchParams.get("fecha") ?? ""
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return new Response("Fecha inválida", { status: 400 })
  const orders = await getDb().order.findMany({
    where: { deliveryDate: dbDateFromKey(fecha) },
    include: { payments: true },
    orderBy: { code: "asc" },
  })
  const header = ["codigo", "registrado", "estado", "cliente", "celular", "distrito", "subtotal", "ahorro", "delivery", "saldo_favor", "total", "total_final", "adelanto_pagado", "saldo_pagado", "devoluciones"]
  const rows = orders.map((o) => {
    const sum = (k: string) => o.payments.filter((p) => p.kind === k).reduce((a, p) => a + p.amountCents, 0)
    return [
      o.code,
      formatLimaDateTime(o.createdAt),
      ORDER_STATUS_LABEL[o.status],
      o.contactName,
      o.contactPhone,
      o.districtName,
      cents(o.subtotalCents),
      cents(o.promoSavingsCents),
      cents(o.deliveryFeeCents),
      cents(o.creditsAppliedCents),
      cents(o.totalCents),
      cents(o.finalTotalCents),
      cents(sum("ADELANTO")),
      cents(sum("SALDO")),
      cents(sum("DEVOLUCION")),
    ]
      .map((v) => cell(String(v)))
      .join(";")
  })
  await getDb().auditLog.create({ data: { actorId: state.staff.id, action: "reporte.exportar", entity: "pedido", after: { fecha, filas: rows.length } } })
  return new Response("\uFEFF" + [header.join(";"), ...rows].join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pedidos-${fecha}.csv"`,
      "Cache-Control": "no-store",
    },
  })
}
