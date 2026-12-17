"use client"

/** Control +/− de cantidades. */

import { Minus, Plus } from "lucide-react"
import { cn } from "@/lib/utils"

export function Stepper({
  label,
  valueText,
  onDecrement,
  onIncrement,
  decrementDisabled,
  incrementDisabled,
  className,
  size = "md",
}: {
  label: string
  valueText: string
  onDecrement: () => void
  onIncrement: () => void
  decrementDisabled?: boolean
  incrementDisabled?: boolean
  className?: string
  size?: "sm" | "md"
}) {
  const btn =
    "flex items-center justify-center rounded-full bg-card text-foreground shadow-sm transition-colors duration-state-change hover:bg-accent disabled:opacity-40 disabled:pointer-events-none"
  const dim = size === "sm" ? "size-10" : "size-11"
  return (
    <div className={cn("flex items-center gap-1 rounded-full bg-muted p-0.5", className)} role="group" aria-label={label}>
      <button type="button" className={cn(btn, dim)} onClick={onDecrement} disabled={decrementDisabled} aria-label={`Disminuir ${label}`}>
        <Minus className="size-4" aria-hidden />
      </button>
      <span className="min-w-14 text-center text-label-lg tabular-nums" aria-live="polite">
        {valueText}
      </span>
      <button type="button" className={cn(btn, dim)} onClick={onIncrement} disabled={incrementDisabled} aria-label={`Aumentar ${label}`}>
        <Plus className="size-4" aria-hidden />
      </button>
    </div>
  )
}
