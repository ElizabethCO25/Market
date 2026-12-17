"use server"

/**
 * Server Actions del panel sobre pedidos: adelanto, cambios de estado, pagos y total final.
 * Las transiciones usan bloqueo optimista para que dos personas no pisen el mismo pedido.
 */

import { refresh } from "next/cache"
import { z } from "zod"
import { parseSoles } from "@/domain/money"
import { canTransition, ORDER_STATUS_LABEL, type OrderStatus } from "@/domain/order-status"
import type { ActionResult } from "@/features/types"
import type { Prisma } from "@/generated/prisma/client"
import { AdminError, adminRun, audit } from "../admin/run"
import { getDb } from "../db"
import type { Staff } from "../staff"

type Tx = Prisma.TransactionClient

const METHODS = ["YAPE", "PLIN", "TRANSFERENCIA", "EFECTIVO", "OTRO"] as const
const money = z.string().trim().min(1, "Ingresa un monto.").max(12)

const paymentSchema = z.object({
  orderId: z.uuid(),
  method: z.enum(METHODS),
  amount: money,
  reference: z.string().trim().max(80).optional().default(""),
})

async function loadOrder(tx: Tx, orderId: string) {
  const order = await tx.order.findUnique({ where: { id: orderId } })
  if (!order) throw new AdminError("No encontramos el pedido.")
  return order
}

/** Devuelve al cliente el saldo a favor que usó en el pedido (cancelaciones). */
async function refundCredits(tx: Tx, orderId: string, profileId: string, code: string) {
  const used = await tx.creditEntry.findMany({ where: { orderId, amountCents: { lt: 0 } } })
  const refunded = await tx.creditEntry.count({ where: { orderId, amountCents: { gt: 0 }, note: { startsWith: "Devolución" } } })
  if (!used.length || refunded) return
  await tx.creditEntry.createMany({
    data: used.map((u) => ({
      profileId,
      orderId,
      reason: u.reason,
      amountCents: -u.amountCents,
      note: `Devolución por cancelación ${code}`,
    })),
  })
}

async function transition(tx: Tx, staff: Staff, orderId: string, to: OrderStatus, note?: string) {
  const order = await loadOrder(tx, orderId)
  if (!canTransition(order.status, to)) {
    throw new AdminError(`No se puede pasar de ${ORDER_STATUS_LABEL[order.status]} a ${ORDER_STATUS_LABEL[to]}.`)
  }
  // Bloqueo optimista: si otra persona cambió el estado en paralelo, no se pisa.
  const updated = await tx.order.updateMany({ where: { id: orderId, status: order.status }, data: { status: to } })
  if (updated.count !== 1) throw new AdminError("El pedido cambió mientras lo editabas. Recarga e inténtalo otra vez.")
  await tx.orderEvent.create({ data: { orderId, fromStatus: order.status, toStatus: to, actorId: staff.id, note: note || null } })
  await audit(tx, staff, "pedido.estado", "pedido", orderId, { estado: order.status, codigo: order.code }, { estado: to, codigo: order.code })
  if (to === "CANCELADO") await refundCredits(tx, orderId, order.profileId, order.code)
  return order
}

/** Confirma el adelanto (pago manual por Yape/Plin/transferencia) y pasa el pedido a "Adelanto confirmado". */
export async function confirmAdvanceAction(input: z.input<typeof paymentSchema>): Promise<ActionResult<{ code: string }>> {
  return adminRun("OPERADOR", async (staff) => {
    const data = paymentSchema.parse(input)
    let amountCents: number
    try {
      amountCents = parseSoles(data.amount)
    } catch {
      throw new AdminError("Monto inválido.")
    }
    if (amountCents <= 0) throw new AdminError("El monto debe ser mayor a 0.")
    const order = await getDb().$transaction(async (tx) => {
      const order = await transition(tx, staff, data.orderId, "ADELANTO_CONFIRMADO", `Adelanto ${data.method.toLowerCase()}`)
      const payment = await tx.payment.create({
        data: {
          orderId: order.id,
          kind: "ADELANTO",
          method: data.method,
          amountCents,
          reference: data.reference || null,
          paidAt: new Date(),
          recordedById: staff.id,
        },
      })
      await audit(tx, staff, "pago.registrar", "pago", payment.id, null, {
        pedido: order.code,
        tipo: "ADELANTO",
        metodo: data.method,
        monto_centimos: amountCents,
      })
      return order
    })
    refresh()
    return { ok: true, data: { code: order.code } }
  })
}

const statusSchema = z.object({
  orderId: z.uuid(),
  to: z.enum(["EN_PREPARACION", "EN_CAMINO", "ENTREGADO", "CANCELADO"]),
  note: z.string().trim().max(300).optional().default(""),
})

/** Avanza o cancela un pedido respetando las transiciones permitidas. */
export async function changeOrderStatusAction(input: z.input<typeof statusSchema>): Promise<ActionResult<{ code: string }>> {
  return adminRun("OPERADOR", async (staff) => {
    const data = statusSchema.parse(input)
    if (data.to === "CANCELADO" && !data.note) throw new AdminError("Indica el motivo de la cancelación.")
    const order = await getDb().$transaction((tx) => transition(tx, staff, data.orderId, data.to, data.note))
    refresh()
    return { ok: true, data: { code: order.code } }
  })
}

const extraPaymentSchema = paymentSchema.extend({ kind: z.enum(["SALDO", "DEVOLUCION"]) })

/** Registra el cobro del saldo al entregar o una devolución. */
export async function registerPaymentAction(input: z.input<typeof extraPaymentSchema>): Promise<ActionResult> {
  return adminRun("OPERADOR", async (staff) => {
    const data = extraPaymentSchema.parse(input)
    let amountCents: number
    try {
      amountCents = parseSoles(data.amount)
    } catch {
      throw new AdminError("Monto inválido.")
    }
    if (amountCents <= 0) throw new AdminError("El monto debe ser mayor a 0.")
    await getDb().$transaction(async (tx) => {
      const order = await loadOrder(tx, data.orderId)
      if (data.kind === "SALDO" && order.status === "CANCELADO") throw new AdminError("El pedido está cancelado.")
      const payment = await tx.payment.create({
        data: {
          orderId: order.id,
          kind: data.kind,
          method: data.method,
          amountCents,
          reference: data.reference || null,
          paidAt: new Date(),
          recordedById: staff.id,
        },
      })
      await audit(tx, staff, "pago.registrar", "pago", payment.id, null, {
        pedido: order.code,
        tipo: data.kind,
        metodo: data.method,
        monto_centimos: amountCents,
      })
    })
    refresh()
    return { ok: true, data: null }
  })
}

const finalSchema = z.object({ orderId: z.uuid(), amount: money })

/** Registra el total final con el peso real; el saldo a cobrar se recalcula. */
export async function setFinalTotalAction(input: z.input<typeof finalSchema>): Promise<ActionResult> {
  return adminRun("OPERADOR", async (staff) => {
    const data = finalSchema.parse(input)
    let cents: number
    try {
      cents = parseSoles(data.amount)
    } catch {
      throw new AdminError("Monto inválido.")
    }
    if (cents <= 0) throw new AdminError("El total debe ser mayor a 0.")
    await getDb().$transaction(async (tx) => {
      const order = await loadOrder(tx, data.orderId)
      if (order.status === "ENTREGADO" || order.status === "CANCELADO") throw new AdminError("El pedido ya está cerrado.")
      await tx.order.update({ where: { id: order.id }, data: { finalTotalCents: cents } })
      await audit(tx, staff, "pedido.total_final", "pedido", order.id, { total_final_centimos: order.finalTotalCents }, { total_final_centimos: cents, codigo: order.code })
    })
    refresh()
    return { ok: true, data: null }
  })
}
