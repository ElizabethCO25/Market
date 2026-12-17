/** Precio de un producto con unidad y precio regular tachado si hay promoción. */

import { formatPEN } from "@/domain/money"
import { priceUnit } from "@/lib/product"
import { cn } from "@/lib/utils"
import type { CatalogProduct } from "@/server/catalog"

export function ProductPrice({ product, className, size = "md" }: { product: CatalogProduct; className?: string; size?: "md" | "lg" }) {
  const promo = product.compareAtPriceCents !== null && product.compareAtPriceCents > product.priceCents
  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-1.5", className)}>
      <span className={cn("tabular-nums", size === "lg" ? "text-headline-md text-primary" : "text-label-lg text-foreground")}>
        {formatPEN(product.priceCents)}
      </span>
      <span className="text-body-sm text-muted-foreground">/{priceUnit(product)}</span>
      {promo && (
        <span className="text-body-sm text-muted-foreground tabular-nums line-through">
          <span className="sr-only">Antes </span>
          {formatPEN(product.compareAtPriceCents!)}
        </span>
      )}
    </div>
  )
}
