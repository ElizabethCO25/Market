/**
 * Armado del borrador de pedido a partir del carrito. Es la regla central del checkout y la usan
 * tanto la vista previa del navegador como el servidor al registrar (el servidor siempre recalcula).
 */

import type { Cents } from "./money"
import { computeTotals, type OrderTotals } from "./pricing"
import {
  estimatedGrams,
  isValidQuantity,
  lineSubtotal,
  type QuantityMode,
  type SellConfig,
} from "./quantity"
import { deliveryDateForCutoff, nextCutoff } from "./schedule"
import type { District, StoreSettings } from "./settings"

/** Producto tal como lo necesita el cálculo del pedido (fuente: base de datos, nunca el cliente). */
export interface PricingProduct extends SellConfig {
  id: string
  name: string
  unitShort: string
  compareAtPriceCents: Cents | null
  isAvailable: boolean
}

export interface RequestedItem {
  productId: string
  mode: QuantityMode
  value: number
}

/**
 * Saldo a favor por origen. Se muestra separado en el resumen ("Saldo por incidencias" y
 * "Saldo por referidos") y se consume en ese orden.
 */
export interface CreditBalances {
  incidents: Cents
  referrals: Cents
}

/** Saldo a favor vacío (cliente sin incidencias ni referidos). */
export const NO_CREDITS: CreditBalances = { incidents: 0, referrals: 0 }

export interface DraftLine {
  productId: string
  productName: string
  unitShort: string
  sellMode: SellConfig["sellMode"]
  mode: QuantityMode
  quantity: number
  estimatedGrams: number | null
  unitPriceCents: Cents
  compareAtPriceCents: Cents | null
  subtotalCents: Cents
  regularSubtotalCents: Cents | null
}

export interface OrderDraft {
  lines: DraftLine[]
  totals: OrderTotals
  credits: CreditBalances
  district: District
  cutoffAt: Date
  deliveryDate: Date
}

export type DraftError =
  | { code: "EMPTY" }
  | { code: "INVALID_DISTRICT" }
  | { code: "UNKNOWN_PRODUCT"; productIds: string[] }
  | { code: "UNAVAILABLE"; productIds: string[] }
  | { code: "INVALID_QUANTITY"; productIds: string[] }
  | { code: "BELOW_MINIMUM"; missingCents: Cents }

export type DraftResult = { ok: true; draft: OrderDraft } | { ok: false; error: DraftError }

/** Máximo de productos distintos por pedido (protege al servidor de carritos abusivos). */
export const MAX_LINES_PER_ORDER = 60

/** Reparte el saldo aplicado entre los orígenes: primero incidencias, luego referidos. */
export function allocateCredits(applied: Cents, balances: CreditBalances): CreditBalances {
  const incidents = Math.min(applied, Math.max(0, balances.incidents))
  const referrals = Math.min(applied - incidents, Math.max(0, balances.referrals))
  return { incidents, referrals }
}

/**
 * Construye el pedido a partir de lo que pide el cliente y los datos vigentes del servidor.
 * Es la única fuente de verdad de precios y totales: el carrito solo aporta producto y cantidad.
 */
export function buildOrderDraft(input: {
  items: RequestedItem[]
  products: ReadonlyMap<string, PricingProduct>
  settings: StoreSettings
  districtSlug: string
  credits?: CreditBalances
  now: Date
}): DraftResult {
  const { items, products, settings, now } = input
  if (items.length === 0) return { ok: false, error: { code: "EMPTY" } }

  const district = settings.districts.find((d) => d.slug === input.districtSlug)
  if (!district) return { ok: false, error: { code: "INVALID_DISTRICT" } }

  const unknown: string[] = []
  const unavailable: string[] = []
  const invalid: string[] = []
  const seen = new Set<string>()
  const lines: DraftLine[] = []

  for (const item of items.slice(0, MAX_LINES_PER_ORDER)) {
    if (seen.has(item.productId)) continue
    seen.add(item.productId)
    const p = products.get(item.productId)
    if (!p) {
      unknown.push(item.productId)
      continue
    }
    if (!p.isAvailable) {
      unavailable.push(p.id)
      continue
    }
    const q = { mode: item.mode, value: item.value }
    if (!isValidQuantity(p, q)) {
      invalid.push(p.id)
      continue
    }
    const subtotalCents = lineSubtotal(p, q)
    const hasPromo = p.compareAtPriceCents !== null && p.compareAtPriceCents > p.priceCents
    lines.push({
      productId: p.id,
      productName: p.name,
      unitShort: p.unitShort,
      sellMode: p.sellMode,
      mode: q.mode,
      quantity: q.value,
      estimatedGrams: estimatedGrams(p, q),
      unitPriceCents: p.priceCents,
      compareAtPriceCents: hasPromo ? p.compareAtPriceCents : null,
      subtotalCents,
      regularSubtotalCents: hasPromo ? lineSubtotal(p, q, p.compareAtPriceCents ?? p.priceCents) : null,
    })
  }

  if (unknown.length) return { ok: false, error: { code: "UNKNOWN_PRODUCT", productIds: unknown } }
  if (unavailable.length) return { ok: false, error: { code: "UNAVAILABLE", productIds: unavailable } }
  if (invalid.length) return { ok: false, error: { code: "INVALID_QUANTITY", productIds: invalid } }

  const balances = input.credits ?? NO_CREDITS
  const totals = computeTotals(lines, settings, {
    district,
    availableCreditsCents: Math.max(0, balances.incidents) + Math.max(0, balances.referrals),
  })
  if (!totals.meetsMinimum) {
    return { ok: false, error: { code: "BELOW_MINIMUM", missingCents: totals.missingForMinimumCents } }
  }

  const cutoffAt = nextCutoff(now, settings)
  return {
    ok: true,
    draft: {
      lines,
      totals,
      credits: allocateCredits(totals.creditsAppliedCents, balances),
      district,
      cutoffAt,
      deliveryDate: deliveryDateForCutoff(cutoffAt, settings),
    },
  }
}

/** Mensaje claro en español para cada error del borrador de pedido. */
export function draftErrorMessage(error: DraftError): string {
  switch (error.code) {
    case "EMPTY":
      return "Tu canasta está vacía."
    case "INVALID_DISTRICT":
      return "Elige un distrito de entrega válido."
    case "UNKNOWN_PRODUCT":
      return "Algunos productos ya no están en el catálogo. Revisa tu canasta."
    case "UNAVAILABLE":
      return "Algunos productos se agotaron. Quítalos de tu canasta para continuar."
    case "INVALID_QUANTITY":
      return "Revisa las cantidades de tu canasta."
    case "BELOW_MINIMUM":
      return "Tu pedido aún no alcanza el mínimo."
  }
}
