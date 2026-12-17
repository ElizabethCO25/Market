"use client"

/** Carrito en panel lateral: líneas, cantidades, avisos, mínimo y paso al checkout. */

import { AlertTriangle, ShoppingBasket, Trash2 } from "lucide-react"
import Link from "next/link"
import { useEffect } from "react"
import { useStore } from "@/components/store/store-provider"
import { Stepper } from "@/components/catalog/stepper"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { formatPEN } from "@/domain/money"
import { formatQuantity, stepValue } from "@/domain/quantity"
import { useCartSummary, type CartLine } from "@/hooks/use-cart-summary"
import { useIsDesktop } from "@/hooks/use-media-query"
import { useRemoveWithUndo } from "@/hooks/use-remove-with-undo"
import { track } from "@/lib/analytics"
import { priceUnit, sellConfig } from "@/lib/product"
import { useCart } from "@/stores/cart"
import { useUI } from "@/stores/ui"

/** Carrito como panel lateral (desktop) u hoja inferior (móvil). */
export function CartSheet() {
  const open = useUI((s) => s.cartOpen)
  const setOpen = useUI((s) => s.setCartOpen)
  const desktop = useIsDesktop()
  const summary = useCartSummary()
  const { settings } = useStore()
  const { lines, totals, progress, district } = summary

  useEffect(() => {
    if (open) track("view_cart", { items: summary.count })
  }, [open, summary.count])

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent
        side={desktop ? "right" : "bottom"}
        className={
          desktop
            ? "w-full gap-0 sm:max-w-[440px]"
            : "max-h-[92dvh] gap-0 rounded-t-xl"
        }
      >
        <SheetHeader className="border-b border-border px-5 py-4">
          <SheetTitle className="text-headline-md">Tu pedido</SheetTitle>
          <SheetDescription className="sr-only">Revisa y edita los productos de tu pedido semanal.</SheetDescription>
        </SheetHeader>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-12 text-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-accent text-primary">
              <ShoppingBasket className="size-8" aria-hidden />
            </span>
            <p className="text-title-md">Tu pedido está vacío.</p>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Explorar la lista de esta semana
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5">
              <div className="my-4 rounded-lg border border-border bg-surface-low p-3">
                <p className="text-body-sm" aria-live="polite">
                  {district && !district.inZone
                    ? `Fuera de zona: envío referencial ${formatPEN(settings.outOfZoneFeeCents)}.`
                    : totals.freeShipping
                      ? "Tienes envío gratis en tu zona."
                      : `Te faltan ${formatPEN(totals.missingForFreeShippingCents)} para envío gratis.`}
                </p>
                {(!district || district.inZone) && (
                  <Progress value={progress} className="mt-2 h-2 bg-muted [&>div]:bg-verde-bosque" aria-label="Progreso hacia envío gratis" />
                )}
              </div>
              <ul className="divide-y divide-border">
                {lines.map((line) => (
                  <CartLineRow key={line.product.id} line={line} />
                ))}
              </ul>
            </div>
            <SheetFooter className="gap-3 border-t border-border px-5 py-4">
              {totals.promoSavingsCents > 0 && (
                <div className="flex justify-between text-body-md text-verde-bosque">
                  <span>Ahorro por promociones</span>
                  <span className="tabular-nums">-{formatPEN(totals.promoSavingsCents)}</span>
                </div>
              )}
              <div className="flex items-baseline justify-between">
                <span className="text-body-md text-muted-foreground">Subtotal productos</span>
                <span className="text-headline-md text-primary tabular-nums">{formatPEN(totals.subtotalCents)}</span>
              </div>
              <p className="text-body-sm text-muted-foreground">
                El delivery y el adelanto del {settings.advancePercent} % se calculan en el siguiente paso.
              </p>
              {!totals.meetsMinimum && (
                <p className="rounded-md bg-secondary/60 px-3 py-2 text-body-sm text-secondary-foreground" role="status">
                  Pedido mínimo de {formatPEN(settings.minOrderCents)}. Te faltan {formatPEN(totals.missingForMinimumCents)} para continuar.
                </p>
              )}
              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" onClick={() => setOpen(false)}>
                  Seguir agregando
                </Button>
                {totals.meetsMinimum ? (
                  <Button asChild onClick={() => track("begin_checkout", { value_cents: totals.subtotalCents })}>
                    <Link href="/checkout/entrega" onClick={() => setOpen(false)}>
                      Continuar
                    </Link>
                  </Button>
                ) : (
                  <Button disabled>Continuar</Button>
                )}
              </div>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

function CartLineRow({ line }: { line: CartLine }) {
  const { product, quantity, subtotalCents, regularSubtotalCents, priceChanged, unavailable, item } = line
  const setItem = useCart((s) => s.setItem)
  const acceptPrice = useCart((s) => s.acceptPrice)
  const removeWithUndo = useRemoveWithUndo()
  const config = sellConfig(product)

  function step(direction: 1 | -1) {
    const next = stepValue(config, quantity, direction)
    if (next === 0) removeWithUndo(product.id, product.name)
    else setItem({ ...item, value: next })
  }

  return (
    <li className="flex flex-col gap-2 py-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-title-md">{product.name}</span>
            {product.promoLabel && !unavailable && (
              <span className="rounded-full bg-secondary px-2 py-0.5 text-label-sm text-secondary-foreground">{product.promoLabel}</span>
            )}
          </div>
          <span className="text-body-sm text-muted-foreground tabular-nums">
            {formatPEN(product.priceCents)} / {priceUnit(product)} ·{" "}
            <strong className="font-medium text-foreground">{formatPEN(subtotalCents)}</strong>
            {regularSubtotalCents && <span className="ml-1 line-through">{formatPEN(regularSubtotalCents)}</span>}
          </span>
        </div>
        {unavailable ? (
          <Button variant="ghost" size="icon-sm" onClick={() => removeWithUndo(product.id, product.name)} aria-label={`Quitar ${product.name}`}>
            <Trash2 />
          </Button>
        ) : (
          <Stepper
            size="sm"
            label={`cantidad de ${product.name}`}
            valueText={formatQuantity(quantity, product.unitShort)}
            onDecrement={() => step(-1)}
            onIncrement={() => step(1)}
          />
        )}
      </div>
      {unavailable && (
        <p className="flex items-center gap-1.5 rounded-md bg-destructive/10 px-3 py-2 text-body-sm text-destructive">
          <AlertTriangle className="size-4 shrink-0" aria-hidden /> Agotado esta semana. No se incluirá en tu pedido.
        </p>
      )}
      {!unavailable && priceChanged && (
        <div className="flex items-center justify-between gap-2 rounded-md bg-warning/10 px-3 py-2 text-body-sm text-warning">
          <span className="flex items-center gap-1.5">
            <AlertTriangle className="size-4 shrink-0" aria-hidden />
            El precio cambió de {formatPEN(item.priceCentsAtAdd)} a {formatPEN(product.priceCents)}.
          </span>
          <button type="button" className="min-h-11 shrink-0 font-semibold underline" onClick={() => acceptPrice(product.id, product.priceCents)}>
            Entendido
          </button>
        </div>
      )}
    </li>
  )
}
