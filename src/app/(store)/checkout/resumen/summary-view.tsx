"use client"

/** Resumen del pedido: canasta, saldo a favor, términos y registro del pedido (el servidor recalcula los montos). */

import { CircleCheck } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import { PageSkeleton, RequireAuth } from "@/components/account/require-auth"
import { StickyAction } from "@/components/layout/sticky-action"
import { Redirect } from "@/components/account/redirect"
import { ProductImage } from "@/components/catalog/product-image"
import { CheckoutHeader } from "@/components/checkout/checkout-header"
import { EmptyCheckout } from "@/components/checkout/empty-checkout"
import { FormAlert } from "@/components/forms/form-alert"
import { lineQuantityText, minus, TotalRow } from "@/components/orders/order-parts"
import { useStore } from "@/components/store/store-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { draftErrorMessage } from "@/domain/checkout"
import { formatPEN } from "@/domain/money"
import { cutoffLabel, formatLimaDate } from "@/domain/schedule"
import { brand } from "@/config/brand"
import { useGateway, useRefreshAccount } from "@/features/gateway/provider"
import type { Viewer } from "@/features/types"
import { useCheckoutDraft } from "@/hooks/use-checkout-draft"
import { useMounted } from "@/hooks/use-mounted"
import { track } from "@/lib/analytics"
import { cn } from "@/lib/utils"
import { useCart } from "@/stores/cart"
import { useCheckout } from "@/stores/checkout"
import { useUI } from "@/stores/ui"

export function SummaryPage() {
  return <RequireAuth>{(viewer) => <Summary viewer={viewer} />}</RequireAuth>
}

function Summary({ viewer }: { viewer: Viewer }) {
  const mounted = useMounted()
  const router = useRouter()
  const gateway = useGateway()
  const refresh = useRefreshAccount()
  const { settings, productsById } = useStore()
  const delivery = useCheckout((s) => s.delivery)
  const ensureKey = useCheckout((s) => s.ensureKey)
  const complete = useCheckout((s) => s.complete)
  const clearCart = useCart((s) => s.clear)
  const setCartOpen = useUI((s) => s.setCartOpen)
  const [use, setUse] = useState({ incidents: true, referrals: true })
  const [accepted, setAccepted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const credits = useMemo(
    () => ({
      incidents: use.incidents ? viewer.credits.incidents : 0,
      referrals: use.referrals ? viewer.credits.referrals : 0,
    }),
    [use, viewer.credits],
  )
  const preview = useCheckoutDraft(delivery?.districtSlug, credits)

  if (!mounted || !preview) return <PageSkeleton />
  if (!delivery) return <Redirect to="/checkout/entrega" />
  if (preview.requested.length === 0) return <EmptyCheckout />

  const { result } = preview
  const district = settings.districts.find((d) => d.slug === delivery.districtSlug)
  const hasCredits = viewer.credits.incidents + viewer.credits.referrals > 0

  const submit = async () => {
    setError(null)
    if (!accepted) return setError("Acepta los términos de compra para registrar tu pedido.")
    setPending(true)
    const r = await gateway.placeOrder({
      ...delivery,
      idempotencyKey: ensureKey(),
      items: preview.requested,
      acceptTerms: true,
      useCredits: use,
    })
    if (!r.ok) {
      setPending(false)
      if (r.code === "AUTH") return router.replace("/ingresar?next=/checkout/resumen")
      return setError(r.error)
    }
    track("order_created", {
      value_cents: result.ok ? result.draft.totals.totalCents : 0,
      items: preview.requested.length,
    })
    complete(r.data.code)
    clearCart()
    await refresh()
    router.replace(`/checkout/registrado?codigo=${encodeURIComponent(r.data.code)}`)
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 pb-32 sm:px-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start lg:gap-8 lg:px-8 lg:py-10 lg:pb-10">
      <div className="flex flex-col gap-6">
        <CheckoutHeader step={2} title="Resumen del pedido" backHref="/checkout/entrega" backLabel="Volver a entrega" />

        <section className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="text-title-md">Entrega</h2>
            <Link href="/checkout/entrega" className="text-label-lg text-primary underline-offset-4 hover:underline">
              Editar
            </Link>
          </div>
          <p className="text-body-md">
            {district?.name} · {delivery.addressLine}
          </p>
          {result.ok && (
            <p className="text-body-sm text-muted-foreground">
              {formatLimaDate(result.draft.deliveryDate)} entre {settings.deliveryWindow.replace("–", " y ")} h · Recibe{" "}
              {delivery.contactName}
            </p>
          )}
        </section>

        <section className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="text-title-md">Tu canasta ({preview.requested.length})</h2>
            <button type="button" onClick={() => setCartOpen(true)} className="text-label-lg text-primary underline-offset-4 hover:underline">
              Editar canasta
            </button>
          </div>
          <ul className="divide-y divide-border">
            {result.ok
              ? result.draft.lines.map((l) => {
                  const product = productsById.get(l.productId)
                  return (
                    <li key={l.productId} className="flex items-center gap-3 py-3">
                      {product && (
                        <div className="relative size-12 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                          <ProductImage product={product} sizes="48px" />
                        </div>
                      )}
                      <div className="flex min-w-0 flex-1 flex-col">
                        <span className="flex flex-wrap items-center gap-2 text-body-md">
                          {l.productName}
                          {product?.promoLabel && l.compareAtPriceCents && (
                            <Badge variant="secondary" className="bg-secondary text-secondary-foreground">{product.promoLabel}</Badge>
                          )}
                        </span>
                        <span className="text-body-sm text-muted-foreground">{lineQuantityText(l)}</span>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-label-lg tabular-nums">{formatPEN(l.subtotalCents)}</span>
                        {l.regularSubtotalCents && (
                          <span className="text-body-sm text-muted-foreground line-through tabular-nums">{formatPEN(l.regularSubtotalCents)}</span>
                        )}
                      </div>
                    </li>
                  )
                })
              : null}
          </ul>
          {!result.ok && (
            <FormAlert>
              <p>{draftErrorMessage(result.error)}</p>
              {result.error.code === "BELOW_MINIMUM" && (
                <p>
                  Te faltan {formatPEN(result.error.missingCents)} para el mínimo de {formatPEN(settings.minOrderCents)}.
                </p>
              )}
              <button type="button" onClick={() => setCartOpen(true)} className="w-fit font-semibold underline underline-offset-4">
                Revisar canasta
              </button>
            </FormAlert>
          )}
        </section>
      </div>

      {result.ok && (
        <aside className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-card lg:sticky lg:top-24">
          <h2 className="text-headline-md">Totales y adelanto</h2>
          <dl className="flex flex-col gap-2">
            {result.draft.totals.promoSavingsCents > 0 && (
              <>
                <TotalRow label="Subtotal sin promos" value={formatPEN(result.draft.totals.subtotalCents + result.draft.totals.promoSavingsCents)} tone="muted" />
                <TotalRow label="Ahorro por promociones" value={minus(result.draft.totals.promoSavingsCents)} tone="primary" />
              </>
            )}
            <TotalRow label="Subtotal" value={formatPEN(result.draft.totals.subtotalCents)} tone="muted" />
            <TotalRow
              label={`Delivery (${result.draft.district.name})`}
              value={result.draft.totals.deliveryFeeCents === 0 ? "Gratis" : formatPEN(result.draft.totals.deliveryFeeCents)}
              tone="muted"
            />
          </dl>

          {hasCredits && (
            <fieldset className="flex flex-col divide-y divide-border rounded-lg border border-border px-3">
              <legend className="px-1 text-body-sm text-muted-foreground">Saldo a favor disponible</legend>
              {(
                [
                  ["incidents", "Saldo por incidencias"],
                  ["referrals", "Saldo por referidos"],
                ] as const
              )
                .filter(([key]) => viewer.credits[key] > 0)
                .map(([key, label]) => (
                  <label key={key} className="flex cursor-pointer items-center gap-3 py-3">
                    <Checkbox checked={use[key]} onCheckedChange={(v) => setUse((u) => ({ ...u, [key]: v === true }))} />
                    <span className="flex flex-1 flex-col">
                      <span className="text-body-md">{label}</span>
                      <span className="text-body-sm text-muted-foreground">{formatPEN(viewer.credits[key])} disponibles</span>
                    </span>
                    <span className={cn("text-label-lg tabular-nums", !use[key] && "text-muted-foreground")}>
                      {use[key] ? minus(result.draft.credits[key]) : formatPEN(0)}
                    </span>
                  </label>
                ))}
            </fieldset>
          )}

          <dl className="flex flex-col gap-3 border-t border-border pt-4">
            <TotalRow label="Total estimado" value={formatPEN(result.draft.totals.totalCents)} strong />
            <div className="flex flex-col gap-1 rounded-lg bg-accent p-3 text-accent-foreground">
              <TotalRow label={<strong>Adelanto del {settings.advancePercent} %</strong>} value={<strong>{formatPEN(result.draft.totals.advanceCents)}</strong>} />
              <TotalRow label="Saldo al recibir el pedido" value={formatPEN(result.draft.totals.balanceCents)} />
            </div>
          </dl>

          <div className="flex flex-col gap-3 rounded-lg border border-border p-3 text-body-sm text-muted-foreground">
            <p>
              Cancelaciones: antes del cierre del {cutoffLabel(settings)}, devolución completa o crédito. Después del cierre, el adelanto no
              se devuelve, salvo que {brand.name} no pueda entregar. El saldo final se ajusta según el peso real de los productos.
            </p>
            <label className="flex cursor-pointer items-start gap-3 text-foreground">
              <Checkbox checked={accepted} onCheckedChange={(v) => setAccepted(v === true)} className="mt-0.5" aria-describedby="terms-error" />
              <span>
                Acepto los{" "}
                <Link href="/legal#terminos" target="_blank" className="text-primary underline underline-offset-4">
                  términos de compra
                </Link>{" "}
                y el tratamiento de datos personales según la{" "}
                <Link href="/legal#privacidad" target="_blank" className="text-primary underline underline-offset-4">
                  política de privacidad
                </Link>
                .
              </span>
            </label>
          </div>

          {error && (
            <FormAlert className="scroll-mt-24" >
              <span id="terms-error">{error}</span>
            </FormAlert>
          )}

          <StickyAction>
            <Button size="lg" className="w-full" disabled={pending} onClick={submit}>
              {pending ? (
                "Registrando…"
              ) : (
                <>
                  <CircleCheck className="size-5" aria-hidden /> Registrar pedido · {formatPEN(result.draft.totals.totalCents)}
                </>
              )}
            </Button>
          </StickyAction>
          <p className="text-center text-body-sm text-muted-foreground">
            No pagas nada ahora: coordinamos el adelanto por WhatsApp.
          </p>
        </aside>
      )}
    </div>
  )
}
