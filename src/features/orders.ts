import { formatPEN } from "@/domain/money"
import { ORDER_STATUS_LABEL } from "@/domain/order-status"
import { formatLimaShortDay } from "@/domain/schedule"
import type { OrderDTO } from "./types"

/** Mensaje prellenado de WhatsApp. Abrirlo no cambia el estado del pedido. */
export function whatsappOrderMessage(o: OrderDTO, intent: "adelanto" | "ayuda" = "adelanto"): string {
  if (intent === "ayuda") return `Hola, necesito ayuda con mi pedido ${o.code} (${ORDER_STATUS_LABEL[o.status]}).`
  return `Hola, registré el pedido ${o.code} para el ${formatLimaShortDay(new Date(o.deliveryDate))}. Total estimado ${formatPEN(o.totalCents)}, adelanto ${formatPEN(o.advanceCents)}. Quisiera coordinar el pago del adelanto.`
}

/** Saldo a favor total aplicado a un pedido (incidencias + referidos). */
export const creditsTotal = (o: Pick<OrderDTO, "credits">) => o.credits.incidents + o.credits.referrals
