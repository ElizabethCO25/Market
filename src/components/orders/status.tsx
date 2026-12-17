/** Insignia de estado del pedido para la vista del cliente. */

import { Check } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { formatPEN } from "@/domain/money"
import { ORDER_STATUS_LABEL, type OrderStatus } from "@/domain/order-status"
import { formatLimaDate } from "@/domain/schedule"
import type { OrderDTO } from "@/features/types"
import { cn } from "@/lib/utils"

export const TRACK_STEPS: OrderStatus[] = ["RECIBIDO", "ADELANTO_CONFIRMADO", "EN_PREPARACION", "EN_CAMINO", "ENTREGADO"]

const SHORT_LABEL: Record<OrderStatus, string> = { ...ORDER_STATUS_LABEL, ADELANTO_CONFIRMADO: "Confirmado" }

export function StatusBadge({ status, short = false }: { status: OrderStatus; short?: boolean }) {
  const tone =
    status === "CANCELADO"
      ? "bg-destructive/10 text-destructive"
      : status === "ENTREGADO"
        ? "bg-muted text-muted-foreground"
        : status === "RECIBIDO"
          ? "bg-secondary text-secondary-foreground"
          : "bg-accent text-accent-foreground"
  return <Badge className={cn("border-0", tone)}>{short ? SHORT_LABEL[status] : ORDER_STATUS_LABEL[status]}</Badge>
}

export function statusMessage(o: OrderDTO): string | null {
  switch (o.status) {
    case "RECIBIDO":
      return `Adelanto del 50 % por confirmar (${formatPEN(o.advanceCents)}).`
    case "ADELANTO_CONFIRMADO":
      return `Adelanto confirmado: ${formatPEN(o.advancePaidCents || o.advanceCents)}.`
    case "EN_PREPARACION":
      return "Seleccionando y lavando tus productos frescos."
    case "EN_CAMINO":
      return `Repartidor en camino a ${o.districtName} (${o.deliveryWindow} h).`
    case "CANCELADO":
      return "Pedido cancelado."
    default:
      return null
  }
}

const STEP_HINT: Partial<Record<OrderStatus, (o: OrderDTO) => string>> = {
  EN_PREPARACION: () => "Sábado por la tarde",
  EN_CAMINO: (o) => `Domingo ${o.deliveryWindow} h`,
}

function stamp(iso: string) {
  const d = new Date(iso)
  const time = d.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "America/Lima" })
  return `${formatLimaDate(d).replace(/^\S+ /, "")} · ${time} h`
}

/** Línea de tiempo de seguimiento (5 pasos). */
export function OrderTimeline({ order }: { order: OrderDTO }) {
  const reached = new Map(order.events.map((e) => [e.status, e.at]))
  const currentIndex = TRACK_STEPS.indexOf(order.status)
  return (
    <ol className="flex flex-col">
      {TRACK_STEPS.map((step, i) => {
        const done = currentIndex >= i
        const at = reached.get(step)
        return (
          <li key={step} className="relative flex gap-3 pb-4 last:pb-0">
            {i < TRACK_STEPS.length - 1 && (
              <span className={cn("absolute top-7 left-[13px] h-[calc(100%-24px)] w-0.5", done && currentIndex > i ? "bg-primary" : "bg-border")} aria-hidden />
            )}
            <span
              className={cn(
                "relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full border-2",
                done ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card",
              )}
            >
              {done && <Check className="size-4" aria-hidden />}
            </span>
            <div className="flex flex-col">
              <span className={cn("text-label-lg", !done && "text-muted-foreground")}>
                {ORDER_STATUS_LABEL[step]}
                <span className="sr-only">{done ? " (completado)" : " (pendiente)"}</span>
              </span>
              <span className="text-body-sm text-muted-foreground">
                {at
                  ? `${stamp(at)}${step === "ADELANTO_CONFIRMADO" ? ` · ${formatPEN(order.advancePaidCents || order.advanceCents)}` : ""}`
                  : (STEP_HINT[step]?.(order) ?? "")}
              </span>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
