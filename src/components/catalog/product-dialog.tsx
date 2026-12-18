"use client"

/** Detalle de producto: elección de peso o unidades y agregado/actualización en el carrito. */

import { Plus, Sparkles } from "lucide-react"
import { useEffect, useState } from "react"
import { useStore } from "@/components/store/store-provider"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { formatPEN } from "@/domain/money"
import { unitsWord } from "@/domain/presentation"
import {
  allowedModes,
  defaultMode,
  formatGrams,
  formatQuantity,
  lineSubtotal,
  minQuantity,
  orderHint,
  stepValue,
  type Quantity,
  type QuantityMode,
  type SellConfig,
} from "@/domain/quantity"
import { useAddToCart } from "@/hooks/use-add-to-cart"
import { useRemoveWithUndo } from "@/hooks/use-remove-with-undo"
import { track } from "@/lib/analytics"
import { sellConfig } from "@/lib/product"
import { cn } from "@/lib/utils"
import type { CatalogProduct } from "@/server/catalog"
import { useCart } from "@/stores/cart"
import { useUI } from "@/stores/ui"
import { ProductPrice } from "./price"
import { ProductImage } from "./product-image"
import { Stepper } from "./stepper"

/** Detalle de producto (popup en móvil y desktop). */
export function ProductDialog() {
  const detailId = useUI((s) => s.detailProductId)
  const openDetail = useUI((s) => s.openDetail)
  const { productsById } = useStore()
  const product = detailId ? productsById.get(detailId) : undefined

  useEffect(() => {
    if (product) track("view_product", { item_id: product.id })
  }, [product])

  return (
    <Dialog open={Boolean(product)} onOpenChange={(open) => !open && openDetail(null)}>
      <DialogContent className="max-h-[92dvh] gap-0 overflow-y-auto rounded-xl p-0 sm:max-w-[440px]">
        {product && <ProductDetail key={product.id} product={product} onDone={() => openDetail(null)} />}
      </DialogContent>
    </Dialog>
  )
}

function initialQuantity(config: SellConfig, current?: Quantity): Record<QuantityMode, number> {
  return {
    kg: current?.mode === "kg" ? current.value : minQuantity(config, "kg"),
    unit: current?.mode === "unit" ? current.value : 1,
  }
}

function ProductDetail({ product, onDone }: { product: CatalogProduct; onDone: () => void }) {
  const config = sellConfig(product)
  const current = useCart((s) => s.items[product.id])
  const removeWithUndo = useRemoveWithUndo()
  const { save } = useAddToCart()
  const modes = allowedModes(config)
  const [mode, setMode] = useState<QuantityMode>(current?.mode ?? defaultMode(config))
  const [values, setValues] = useState(() => initialQuantity(config, current))
  const quantity: Quantity = { mode, value: values[mode] }
  const total = lineSubtotal(config, quantity)
  const soldOut = !product.isAvailable
  const byWeight = config.sellMode !== "UNIT"

  function change(m: QuantityMode, direction: 1 | -1) {
    setMode(m)
    setValues((v) => {
      const next = stepValue(config, { mode: m, value: v[m] }, direction)
      return { ...v, [m]: next === 0 ? minQuantity(config, m) : next }
    })
  }

  return (
    <div className="flex flex-col gap-5 p-5">
      <div className="flex items-start justify-between gap-3 pr-10">
        <span className="rounded-full bg-accent px-3 py-1 text-label-sm text-accent-foreground">{orderHint(config, product.unitLabel)}</span>
      </div>

      <div className="product-stage relative h-56 rounded-lg p-2 sm:h-64">
        <ProductImage product={product} sizes="440px" priority className="drop-shadow-[0_10px_10px_rgb(16_40_24/0.2)]" />
        {product.promoLabel && !soldOut && (
          <span className="absolute top-3 left-3 rounded-full bg-secondary px-2.5 py-0.5 text-label-sm text-secondary-foreground">{product.promoLabel}</span>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <DialogTitle className="text-headline-md">{product.name}</DialogTitle>
        <ProductPrice product={product} size="lg" />
        {byWeight && <p className="text-body-sm text-muted-foreground">El precio puede variar por el peso final.</p>}
        <DialogDescription className="text-body-md text-foreground">
          {product.description}
          {product.origin ? ` Origen: ${product.origin}.` : ""}
        </DialogDescription>
        <p className="mt-1 inline-flex items-center gap-1.5 text-body-sm text-verde-bosque">
          <Sparkles className="size-4" aria-hidden /> Lavados, desinfectados y seleccionados por calidad. No son orgánicos certificados.
        </p>
      </div>

      {soldOut ? (
        <div className="rounded-lg bg-muted p-4 text-body-md">
          Este producto está agotado esta semana. Vuelve a revisar después del próximo cierre.
        </div>
      ) : (
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-title-md">Elige cuánto quieres</legend>
          {modes.map((m) => {
            const selected = mode === m
            const isKg = m === "kg"
            const valueText = isKg ? formatGrams(values.kg) : formatQuantity({ mode: "unit", value: values.unit }, product.unitShort)
            const single = modes.length === 1
            return (
              <div
                key={m}
                className={cn(
                  "flex min-h-16 items-center justify-between gap-3 rounded-lg border p-3 transition-colors duration-state-change",
                  selected && !single ? "border-primary bg-accent/40" : "border-border",
                )}
              >
                <label className="flex flex-1 cursor-pointer items-center gap-3">
                  {!single && (
                    <input
                      type="radio"
                      name={`mode-${product.id}`}
                      checked={selected}
                      onChange={() => setMode(m)}
                      className="size-5 accent-primary"
                    />
                  )}
                  <span className="flex flex-col">
                    <span className="text-title-md">{isKg ? "Peso" : single ? product.unitLabel : capitalize(unitsWord(product.unitShort))}</span>
                    {!isKg && config.sellMode === "BOTH" && (
                      <span className="text-body-sm text-muted-foreground">{formatGrams(config.unitWeightGrams)} aprox. por unidad</span>
                    )}
                  </span>
                </label>
                {selected || single ? (
                  <Stepper
                    label={isKg ? "peso" : unitsWord(product.unitShort)}
                    valueText={valueText}
                    onDecrement={() => change(m, -1)}
                    onIncrement={() => change(m, 1)}
                    decrementDisabled={values[m] <= minQuantity(config, m)}
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setMode(m)}
                    aria-label={`Elegir ${isKg ? "peso" : unitsWord(product.unitShort)}`}
                    className="flex size-11 items-center justify-center rounded-full bg-muted hover:bg-accent"
                  >
                    <Plus className="size-5" aria-hidden />
                  </button>
                )}
              </div>
            )
          })}
        </fieldset>
      )}

      <div className="flex items-center justify-between border-t border-border pt-4">
        <span className="text-title-md">Tus productos</span>
        <span className="text-headline-md text-primary tabular-nums">{soldOut ? "—" : formatPEN(total)}</span>
      </div>

      <div className="flex flex-col gap-2">
        <Button
          size="lg"
          disabled={soldOut}
          onClick={() => {
            save(product, quantity)
            onDone()
          }}
        >
          {soldOut ? "Agotado hoy" : current ? "Actualizar pedido" : "Agregar"}
        </Button>
        {current && (
          <Button
            variant="ghost"
            onClick={() => {
              removeWithUndo(product.id, product.name)
              onDone()
            }}
          >
            Quitar de mi pedido
          </Button>
        )}
      </div>
    </div>
  )
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}
