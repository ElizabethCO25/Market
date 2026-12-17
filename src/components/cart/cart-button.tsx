"use client"

import { ShoppingBasket } from "lucide-react"
import { formatPEN } from "@/domain/money"
import { useCartSummary } from "@/hooks/use-cart-summary"
import { useUI } from "@/stores/ui"

/** Acceso al carrito en la cabecera desktop: contador + subtotal sutil. */
export function CartButton() {
  const { count, totals, mounted } = useCartSummary()
  const setCartOpen = useUI((s) => s.setCartOpen)
  const label =
    count === 0 ? "Abrir tu pedido, vacío" : `Abrir tu pedido, ${count} ${count === 1 ? "producto" : "productos"}, ${formatPEN(totals.subtotalCents)}`

  return (
    <button
      type="button"
      onClick={() => setCartOpen(true)}
      aria-label={label}
      className="group inline-flex h-12 items-center gap-3 rounded-full bg-primary pr-5 pl-2 text-primary-foreground transition-colors duration-state-change hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none"
    >
      <span className="relative flex size-9 items-center justify-center rounded-full bg-white/10">
        <ShoppingBasket className="size-5" aria-hidden />
        {mounted && count > 0 && (
          <span className="absolute -top-1 -right-1 flex min-w-5 items-center justify-center rounded-full bg-verde-marca px-1 text-label-sm font-semibold text-primary tabular-nums">
            {count}
          </span>
        )}
      </span>
      <span className="flex flex-col items-start leading-tight">
        <span className="text-label-sm text-white/75">Tu pedido</span>
        <span className="text-label-lg tabular-nums">{formatPEN(totals.subtotalCents)}</span>
      </span>
    </button>
  )
}
