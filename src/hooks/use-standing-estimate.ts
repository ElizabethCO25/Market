"use client"

/** Hook que estima el total semanal de un pedido fijo con los precios vigentes. */

import { useMemo } from "react"
import { useStore } from "@/components/store/store-provider"
import { computeTotals } from "@/domain/pricing"
import { isValidQuantity, lineSubtotal } from "@/domain/quantity"
import type { StandingItem } from "@/features/types"
import { sellConfig } from "@/lib/product"
import type { CatalogProduct } from "@/server/catalog"

export interface StandingLine {
  item: StandingItem
  product: CatalogProduct
  subtotalCents: number
  regularSubtotalCents: number | null
  unavailable: boolean
}

/** Estimado semanal del pedido fijo con los precios vigentes (los agotados no suman). */
export function useStandingEstimate(items: StandingItem[], districtSlug: string | null) {
  const { productsById, settings } = useStore()
  return useMemo(() => {
    const lines: StandingLine[] = []
    for (const item of items) {
      const product = productsById.get(item.productId)
      if (!product) continue
      const config = sellConfig(product)
      const q = { mode: item.mode, value: item.value }
      const valid = isValidQuantity(config, q)
      lines.push({
        item,
        product,
        subtotalCents: valid ? lineSubtotal(config, q) : 0,
        regularSubtotalCents:
          valid && product.compareAtPriceCents && product.compareAtPriceCents > product.priceCents
            ? lineSubtotal(config, q, product.compareAtPriceCents)
            : null,
        unavailable: !product.isAvailable || !valid,
      })
    }
    const district = settings.districts.find((d) => d.slug === districtSlug) ?? null
    const totals = computeTotals(lines.filter((l) => !l.unavailable), settings, { district })
    return { lines, totals, district }
  }, [items, districtSlug, productsById, settings])
}
