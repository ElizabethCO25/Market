"use client"

/** Tarjeta de producto con agregado rápido y acceso al detalle. */

import { Plus } from "lucide-react"
import { formatQuantity, orderHint } from "@/domain/quantity"
import { useAddToCart } from "@/hooks/use-add-to-cart"
import { useMounted } from "@/hooks/use-mounted"
import { sellConfig } from "@/lib/product"
import { cn } from "@/lib/utils"
import type { CatalogProduct } from "@/server/catalog"
import { useCart } from "@/stores/cart"
import { useUI } from "@/stores/ui"
import { ProductPrice } from "./price"
import { ProductImage } from "./product-image"

/**
 * Card de producto (misma jerarquía en móvil y desktop):
 * foto → precio → nombre → mínimo. Toda la card abre el detalle; el "+" agrega rápido.
 */
export function ProductCard({ product, variant = "grid" }: { product: CatalogProduct; variant?: "grid" | "rail" }) {
  const mounted = useMounted()
  const inCart = useCart((s) => s.items[product.id])
  const openDetail = useUI((s) => s.openDetail)
  const { quickAdd } = useAddToCart()
  const soldOut = !product.isAvailable
  const qty = mounted ? inCart : undefined

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col gap-2 rounded-lg border border-border bg-card p-2.5 shadow-card transition-shadow duration-state-change hover:shadow-md",
        variant === "rail" && "w-40 shrink-0 sm:w-44",
      )}
    >
      <div className="product-stage relative rounded-md p-1">
        {/* La foto va recortada (PNG sin fondo): llena el escenario, flota con sombra y se mueve al pasar el cursor. */}
        <div className={cn("relative w-full", variant === "rail" ? "h-28" : "h-32 sm:h-40")}>
          <ProductImage
            product={product}
            sizes="(min-width: 1024px) 240px, 50vw"
            className="drop-shadow-[0_10px_10px_rgb(16_40_24/0.2)] scale-[1.06] motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:scale-[1.14] motion-safe:group-hover:-rotate-2"
          />
        </div>
        {product.promoLabel && !soldOut && (
          <span className="absolute top-1.5 left-1.5 z-10 rounded-full bg-secondary px-2 py-0.5 text-label-sm text-secondary-foreground">
            {product.promoLabel}
          </span>
        )}
        {!soldOut &&
          (qty ? (
            <button
              type="button"
              onClick={() => openDetail(product.id)}
              aria-label={`Cambiar cantidad de ${product.name}, ahora ${formatQuantity({ mode: qty.mode, value: qty.value }, product.unitShort)}`}
              className="absolute right-1.5 bottom-1.5 z-10 flex h-11 min-w-11 items-center justify-center rounded-full bg-primary px-3 text-body-sm font-semibold text-primary-foreground tabular-nums shadow"
            >
              {formatQuantity({ mode: qty.mode, value: qty.value }, product.unitShort)}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => quickAdd(product)}
              aria-label={`Agregar ${product.name}`}
              className="absolute right-1.5 bottom-1.5 z-10 flex size-11 items-center justify-center rounded-full border border-border bg-card text-primary shadow transition-colors duration-state-change hover:bg-primary hover:text-primary-foreground active:scale-95"
            >
              <Plus className="size-5" aria-hidden />
            </button>
          ))}
      </div>

      <div className="flex flex-1 flex-col justify-end gap-0.5">
        {soldOut ? (
          <span className="self-start rounded-full bg-muted px-2.5 py-0.5 text-label-sm">Agotado hoy</span>
        ) : (
          <ProductPrice product={product} />
        )}
        <h3 className={cn("text-balance", variant === "rail" ? "text-body-sm font-semibold" : "text-title-md")}>
          <button
            type="button"
            onClick={() => openDetail(product.id)}
            className="text-left after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:ring-[3px] focus-visible:after:ring-ring/40"
          >
            {product.name}
          </button>
        </h3>
        <span className="text-body-sm text-muted-foreground">{orderHint(sellConfig(product), product.unitLabel)}</span>
      </div>
    </article>
  )
}
