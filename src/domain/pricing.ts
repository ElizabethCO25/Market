import { percentOf, type Cents } from "./money"
import type { District, StoreSettings } from "./settings"

export interface PricedLine {
  subtotalCents: Cents
  /** Subtotal a precio regular (sin promoción) si existe; para mostrar el ahorro. */
  regularSubtotalCents?: Cents | null
}

export interface OrderTotals {
  subtotalCents: Cents
  promoSavingsCents: Cents
  deliveryFeeCents: Cents
  creditsAppliedCents: Cents
  totalCents: Cents
  advanceCents: Cents
  balanceCents: Cents
  meetsMinimum: boolean
  missingForMinimumCents: Cents
  missingForFreeShippingCents: Cents
  freeShipping: boolean
}

/** Costo de delivery: tarifa fuera de zona, o gratis/tarifa normal según el umbral de envío gratis. */
export function deliveryFee(subtotalCents: Cents, district: Pick<District, "inZone"> | null, s: StoreSettings): Cents {
  if (district && !district.inZone) return s.outOfZoneFeeCents
  return subtotalCents >= s.freeShippingThresholdCents ? 0 : s.deliveryFeeCents
}

/**
 * Totales del pedido. El mínimo y el envío gratis se evalúan sobre el subtotal de productos.
 * El saldo a favor (créditos) se descuenta del total y nunca lo deja negativo.
 */
export function computeTotals(
  lines: PricedLine[],
  s: StoreSettings,
  opts: { district?: Pick<District, "inZone"> | null; availableCreditsCents?: Cents } = {},
): OrderTotals {
  const subtotalCents = lines.reduce((acc, l) => acc + l.subtotalCents, 0)
  const promoSavingsCents = lines.reduce((acc, l) => {
    const regular = l.regularSubtotalCents ?? l.subtotalCents
    return acc + Math.max(0, regular - l.subtotalCents)
  }, 0)
  const fee = subtotalCents === 0 ? 0 : deliveryFee(subtotalCents, opts.district ?? null, s)
  const gross = subtotalCents + fee
  const creditsAppliedCents = Math.min(Math.max(0, opts.availableCreditsCents ?? 0), gross)
  const totalCents = gross - creditsAppliedCents
  const advanceCents = percentOf(totalCents, s.advancePercent)
  const inZone = opts.district ? opts.district.inZone : true
  return {
    subtotalCents,
    promoSavingsCents,
    deliveryFeeCents: fee,
    creditsAppliedCents,
    totalCents,
    advanceCents,
    balanceCents: totalCents - advanceCents,
    meetsMinimum: subtotalCents >= s.minOrderCents,
    missingForMinimumCents: Math.max(0, s.minOrderCents - subtotalCents),
    missingForFreeShippingCents: inZone ? Math.max(0, s.freeShippingThresholdCents - subtotalCents) : 0,
    freeShipping: inZone && subtotalCents >= s.freeShippingThresholdCents,
  }
}

/** Progreso (0–100) hacia el envío gratis. */
export function freeShippingProgress(subtotalCents: Cents, s: StoreSettings): number {
  if (s.freeShippingThresholdCents <= 0) return 100
  return Math.min(100, Math.floor((subtotalCents / s.freeShippingThresholdCents) * 100))
}
