/** Etiquetas de estado y etiquetas genéricas del panel. */

import { CircleCheck, CircleX, Hourglass, Package, Truck, Wallet } from "lucide-react"
import { ORDER_STATUS_LABEL, type OrderStatus } from "@/domain/order-status"
import { cn } from "@/lib/utils"

const STYLE: Record<OrderStatus, { icon: typeof Hourglass; className: string }> = {
  RECIBIDO: { icon: Hourglass, className: "bg-kraft/60 text-foreground" },
  ADELANTO_CONFIRMADO: { icon: Wallet, className: "bg-verde-suave/50 text-verde-bosque" },
  EN_PREPARACION: { icon: Package, className: "bg-verde-suave/50 text-verde-bosque" },
  EN_CAMINO: { icon: Truck, className: "bg-verde-suave/50 text-verde-bosque" },
  ENTREGADO: { icon: CircleCheck, className: "bg-muted text-foreground" },
  CANCELADO: { icon: CircleX, className: "bg-destructive/10 text-destructive" },
}

export function OrderStatusPill({ status, className }: { status: OrderStatus; className?: string }) {
  const { icon: Icon, className: tone } = STYLE[status]
  return (
    <span className={cn("inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 text-label-sm whitespace-nowrap", tone, className)}>
      <Icon className="size-4" aria-hidden />
      {ORDER_STATUS_LABEL[status]}
    </span>
  )
}

/** Etiqueta pequeña genérica (estado, tipo, rol). */
export function Tag({ children, tone = "muted" }: { children: React.ReactNode; tone?: "muted" | "green" | "kraft" | "red" }) {
  const tones = {
    muted: "bg-muted text-foreground",
    green: "bg-verde-suave/50 text-verde-bosque",
    kraft: "bg-kraft/60 text-foreground",
    red: "bg-destructive/10 text-destructive",
  }
  return <span className={cn("inline-flex min-h-6 items-center rounded-full px-2.5 text-label-sm whitespace-nowrap", tones[tone])}>{children}</span>
}
