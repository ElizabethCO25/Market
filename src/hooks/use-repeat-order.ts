"use client"

/** Hook de "Pedir lo mismo": vuelve a cargar al carrito los productos de un pedido anterior que sigan disponibles. */

import { toast } from "sonner"
import { useStore } from "@/components/store/store-provider"
import { isValidQuantity } from "@/domain/quantity"
import type { OrderLineDTO } from "@/features/types"
import { track } from "@/lib/analytics"
import { sellConfig } from "@/lib/product"
import { useCart } from "@/stores/cart"
import { useUI } from "@/stores/ui"

/** "Pedir lo mismo": copia las líneas disponibles al carrito con los precios de esta semana. */
export function useRepeatOrder() {
  const { productsById } = useStore()
  const setItem = useCart((s) => s.setItem)
  const setCartOpen = useUI((s) => s.setCartOpen)
  return (lines: Pick<OrderLineDTO, "productId" | "mode" | "quantity">[]) => {
    let added = 0
    const skipped: string[] = []
    for (const l of lines) {
      const p = productsById.get(l.productId)
      if (!p || !p.isAvailable || !isValidQuantity(sellConfig(p), { mode: l.mode, value: l.quantity })) {
        if (p) skipped.push(p.name)
        else skipped.push("1 producto retirado")
        continue
      }
      setItem({ productId: p.id, mode: l.mode, value: l.quantity, priceCentsAtAdd: p.priceCents })
      added++
    }
    track("repeat_order", { items: added })
    if (added) setCartOpen(true)
    if (skipped.length) toast.warning(`No agregamos: ${skipped.join(", ")}`, { description: "No están disponibles esta semana." })
    else toast.success(`Agregamos ${added} productos a tu canasta`, { description: "Con los precios de esta semana." })
  }
}
