"use client"

/** Barra inferior móvil con el total del carrito. */

import { ShoppingBag } from "lucide-react"
import { usePathname } from "next/navigation"
import { formatPEN } from "@/domain/money"
import { useCartSummary } from "@/hooks/use-cart-summary"
import { useUI } from "@/stores/ui"

/** Barra fija "Ver pedido" sobre la navegación inferior (móvil). */
export function MobileCartBar() {
  const { count, totals, mounted } = useCartSummary()
  const setCartOpen = useUI((s) => s.setCartOpen)
  const pathname = usePathname()
  // En el checkout la acción principal ocupa ese lugar.
  if (!mounted || count === 0 || pathname.startsWith("/checkout")) return null
  return (
    <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-40 px-4 pb-3 lg:hidden">
      <button
        type="button"
        onClick={() => setCartOpen(true)}
        className="flex h-14 w-full items-center justify-between rounded-full bg-primary px-5 text-primary-foreground shadow-lg"
      >
        <span className="flex items-center gap-2 text-label-lg">
          <ShoppingBag className="size-5" aria-hidden /> Ver pedido ({count})
        </span>
        <span className="text-label-lg tabular-nums">{formatPEN(totals.subtotalCents)}</span>
      </button>
    </div>
  )
}
