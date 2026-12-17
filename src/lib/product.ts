/** Utilidades de presentación de productos del catálogo (modo de venta, unidad de precio, promoción). */

import type { SellConfig } from "@/domain/quantity"
import type { CatalogProduct } from "@/server/catalog"

/** Extrae del producto la configuración de venta que usan las reglas de cantidad. */
export function sellConfig(p: CatalogProduct): SellConfig {
  return {
    sellMode: p.sellMode,
    priceCents: p.priceCents,
    minGrams: p.minGrams,
    stepGrams: p.stepGrams,
    unitWeightGrams: p.unitWeightGrams,
  }
}

/** Sufijo del precio: "kg" o la presentación ("und", "atado"…). */
export function priceUnit(p: CatalogProduct): string {
  return p.sellMode === "UNIT" ? p.unitShort : "kg"
}

/** true si el producto tiene precio regular mayor al actual (promoción). */
export function isPromo(p: CatalogProduct): boolean {
  return p.compareAtPriceCents !== null && p.compareAtPriceCents > p.priceCents
}
