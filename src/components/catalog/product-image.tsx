import Image from "next/image"
import { assetPath } from "@/lib/asset"
import { cn } from "@/lib/utils"
import type { CatalogProduct } from "@/server/catalog"
import { CATEGORY_ICON_BY_SLUG, CategoryIcon } from "./category-icon"

/** Foto del producto con tamaños responsivos; si aún no tiene foto, muestra un marcador sobrio. */
export function ProductImage({
  product,
  sizes,
  className,
  priority,
}: {
  product: CatalogProduct
  sizes: string
  className?: string
  priority?: boolean
}) {
  const soldOut = !product.isAvailable
  if (!product.imageUrl) {
    return (
      <div
        role="img"
        aria-label={product.name}
        className={cn("flex size-full flex-col items-center justify-center gap-1 bg-accent/60 text-verde-bosque", soldOut && "opacity-60 grayscale", className)}
      >
        <CategoryIcon icon={CATEGORY_ICON_BY_SLUG[product.categorySlug] ?? "leaf"} className="size-8" />
        <span className="px-2 text-center text-label-sm text-verde-bosque/80">Foto pronto</span>
      </div>
    )
  }
  return (
    <Image
      src={assetPath(product.imageUrl)}
      alt={product.name}
      fill
      sizes={sizes}
      priority={priority}
      className={cn("object-contain", soldOut && "opacity-60 grayscale", className)}
    />
  )
}
