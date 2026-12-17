"use client"

/** Hook que calcula la vista previa del pedido (totales, mínimo, delivery) con las reglas de `src/domain/checkout`. */

import { useMemo } from "react"
import { buildOrderDraft, NO_CREDITS, type CreditBalances, type PricingProduct } from "@/domain/checkout"
import { useStore } from "@/components/store/store-provider"
import { useCart } from "@/stores/cart"
import { useMounted } from "./use-mounted"

/** Vista previa del pedido con las mismas reglas que el servidor (el servidor recalcula al registrar). */
export function useCheckoutDraft(districtSlug: string | null | undefined, credits: CreditBalances = NO_CREDITS) {
  const mounted = useMounted()
  const items = useCart((s) => s.items)
  const { catalog, settings } = useStore()
  return useMemo(() => {
    if (!mounted) return null
    const products = new Map<string, PricingProduct>(catalog.products.map((p) => [p.id, p]))
    const requested = Object.values(items)
      .sort((a, b) => a.addedAt - b.addedAt)
      .map(({ productId, mode, value }) => ({ productId, mode, value }))
    return {
      requested,
      result: buildOrderDraft({
        items: requested,
        products,
        settings,
        districtSlug: districtSlug ?? settings.districts[0].slug,
        credits,
        now: new Date(),
      }),
    }
  }, [mounted, items, catalog, settings, districtSlug, credits])
}
