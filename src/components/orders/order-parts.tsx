/** Piezas reutilizables para mostrar pedidos (líneas, totales, cantidades). */

import { formatPEN } from "@/domain/money"
import { formatGrams, formatQuantity, type QuantityMode, type SellMode } from "@/domain/quantity"
import { cn } from "@/lib/utils"

interface LineLike {
  sellMode: SellMode
  mode: QuantityMode
  quantity: number
  unitShort: string
  unitPriceCents: number
  estimatedGrams: number | null
}

/** "1,5 kg × S/ 11,90" · "2 atado × S/ 2,50" · "4 uds (≈ 1 kg) × S/ 6,50/kg". */
export function lineQuantityText(l: LineLike): string {
  const qty = formatQuantity({ mode: l.mode, value: l.quantity }, l.unitShort)
  if (l.sellMode === "UNIT") return `${qty} × ${formatPEN(l.unitPriceCents)}`
  if (l.mode === "unit" && l.estimatedGrams) return `${qty} (≈ ${formatGrams(l.estimatedGrams)}) × ${formatPEN(l.unitPriceCents)}/kg`
  return `${qty} × ${formatPEN(l.unitPriceCents)}`
}

export function TotalRow({
  label,
  value,
  hint,
  tone = "default",
  strong = false,
}: {
  label: React.ReactNode
  value: React.ReactNode
  hint?: React.ReactNode
  tone?: "default" | "muted" | "primary"
  strong?: boolean
}) {
  return (
    <div className={cn("flex items-start justify-between gap-4", strong ? "text-title-md" : "text-body-md")}>
      <div className="flex flex-col">
        <dt className={cn(tone === "muted" && "text-muted-foreground", tone === "primary" && "text-primary")}>{label}</dt>
        {hint && <span className="text-body-sm text-muted-foreground">{hint}</span>}
      </div>
      <dd className={cn("shrink-0 tabular-nums", tone === "primary" && "font-semibold text-primary", strong && "text-headline-md")}>
        {value}
      </dd>
    </div>
  )
}

export const minus = (cents: number) => `-${formatPEN(cents)}`
