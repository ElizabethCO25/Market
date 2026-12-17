"use client"

/** Piezas de formulario del panel: métodos de pago, estilos de campos y conversión de montos. */

import { cn } from "@/lib/utils"

export const PAYMENT_METHODS = [
  { value: "YAPE", label: "Yape" },
  { value: "PLIN", label: "Plin" },
  { value: "TRANSFERENCIA", label: "Transferencia" },
  { value: "EFECTIVO", label: "Efectivo" },
  { value: "OTRO", label: "Otro" },
] as const

export type PaymentMethodValue = (typeof PAYMENT_METHODS)[number]["value"]

export const inputClass =
  "h-11 w-full rounded-lg border border-border bg-background px-3 text-body-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:opacity-60"

export function MiniField({ label, id, children, className }: { label: string; id: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-label-sm text-muted-foreground">
        {label}
      </label>
      {children}
    </div>
  )
}

/** "1234" céntimos → "12,34" para inputs de monto. */
export const centsToInput = (cents: number) => (cents / 100).toFixed(2).replace(".", ",")
