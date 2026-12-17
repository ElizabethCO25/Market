"use client"

/** Hook para agregar al carrito con la cantidad mínima del producto, aviso y opción de deshacer. */

import { toast } from "sonner"
import { defaultMode, formatQuantity, minQuantity, type Quantity } from "@/domain/quantity"
import { sellConfig } from "@/lib/product"
import { track } from "@/lib/analytics"
import type { CatalogProduct } from "@/server/catalog"
import { useCart } from "@/stores/cart"
import { useUI } from "@/stores/ui"

/** Lógica de agregar al carrito: `quickAdd` (botón + de la tarjeta) y guardado con aviso; bloquea productos agotados. */
export function useAddToCart() {
  const setItem = useCart((s) => s.setItem)
  const items = useCart((s) => s.items)
  const openDetail = useUI((s) => s.openDetail)

  function save(product: CatalogProduct, quantity: Quantity) {
    if (!product.isAvailable) {
      toast.error(`${product.name} está agotado esta semana.`)
      return
    }
    const isNew = !items[product.id]
    setItem({ productId: product.id, mode: quantity.mode, value: quantity.value, priceCentsAtAdd: product.priceCents })
    if (isNew) {
      track("add_to_cart", { item_id: product.id, quantity: quantity.value, mode: quantity.mode })
      toast.success(`Agregaste ${product.name}`, { description: formatQuantity(quantity, product.unitShort) })
    }
  }

  /** Botón "+" del card: si el producto se vende de una sola forma, agrega el mínimo; si no, abre el detalle. */
  function quickAdd(product: CatalogProduct) {
    if (items[product.id] || product.sellMode === "BOTH") {
      openDetail(product.id)
      return
    }
    const config = sellConfig(product)
    const mode = defaultMode(config)
    save(product, { mode, value: minQuantity(config, mode) })
  }

  return { save, quickAdd }
}
