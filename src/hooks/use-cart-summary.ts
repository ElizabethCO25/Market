"use client"

/** Hook que cruza el carrito con el catálogo vigente: líneas, subtotal, agotados y cambios de precio. */

import { useMemo } from "react"
import { computeTotals, freeShippingProgress } from "@/domain/pricing"
import { lineSubtotal, type Quantity } from "@/domain/quantity"
import { useStore } from "@/components/store/store-provider"
import { sellConfig } from "@/lib/product"
import type { CatalogProduct } from "@/server/catalog"
import { useCart, type CartItem } from "@/stores/cart"
import { usePreferences } from "@/stores/preferences"
import { useMounted } from "./use-mounted"

export interface CartLine {
  item: CartItem
  product: CatalogProduct
  quantity: Quantity
  subtotalCents: number
  regularSubtotalCents: number | null
  priceChanged: boolean
  unavailable: boolean
}

/** Vista previa del carrito en el cliente. El servidor recalcula todo al registrar el pedido. */
export function useCartSummary() {
  const mounted = useMounted()
  const items = useCart((s) => s.items)
  const districtSlug = usePreferences((s) => s.districtSlug)
  const { productsById, settings } = useStore()

  return useMemo(() => {
    const source = mounted ? items : {}
    const lines: CartLine[] = []
    for (const item of Object.values(source).sort((a, b) => a.addedAt - b.addedAt)) {
      const product = productsById.get(item.productId)
      if (!product) continue
      const config = sellConfig(product)
      const quantity = { mode: item.mode, value: item.value }
      const subtotalCents = lineSubtotal(config, quantity)
      lines.push({
        item,
        product,
        quantity,
        subtotalCents,
        regularSubtotalCents:
          product.compareAtPriceCents && product.compareAtPriceCents > product.priceCents
            ? lineSubtotal(config, quantity, product.compareAtPriceCents)
            : null,
        priceChanged: item.priceCentsAtAdd !== product.priceCents,
        unavailable: !product.isAvailable,
      })
    }
    const billable = lines.filter((l) => !l.unavailable)
    const district = settings.districts.find((d) => d.slug === districtSlug) ?? null
    const totals = computeTotals(billable, settings, { district })
    return {
      mounted,
      lines,
      count: billable.length,
      district,
      totals,
      progress: freeShippingProgress(totals.subtotalCents, settings),
      hasIssues: lines.some((l) => l.unavailable || l.priceChanged),
    }
  }, [mounted, items, districtSlug, productsById, settings])
}
