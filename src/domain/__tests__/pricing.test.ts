/** Pruebas de totales: delivery en zona/fuera de zona, envío gratis, adelanto del 50 % y saldo. */

import { describe, expect, it } from "vitest"
import { computeTotals, deliveryFee, freeShippingProgress } from "../pricing"
import { DEFAULT_SETTINGS as S } from "../settings"

const inZone = { inZone: true }
const outZone = { inZone: false }

describe("delivery", () => {
  it("cobra S/ 7,90 bajo S/ 149 y es gratis desde S/ 149 en zona", () => {
    expect(deliveryFee(14899, inZone, S)).toBe(790)
    expect(deliveryFee(14900, inZone, S)).toBe(0)
  })
  it("fuera de zona cobra la tarifa referencial configurable", () => {
    expect(deliveryFee(20000, outZone, S)).toBe(S.outOfZoneFeeCents)
    expect(deliveryFee(20000, outZone, { ...S, outOfZoneFeeCents: 2500 })).toBe(2500)
  })
})

describe("computeTotals", () => {
  it("valida el pedido mínimo de S/ 49 sobre el subtotal de productos", () => {
    const t = computeTotals([{ subtotalCents: 4899 }], S, { district: inZone })
    expect(t.meetsMinimum).toBe(false)
    expect(t.missingForMinimumCents).toBe(1)
    expect(computeTotals([{ subtotalCents: 4900 }], S).meetsMinimum).toBe(true)
  })

  it("respeta un mínimo configurado distinto", () => {
    expect(computeTotals([{ subtotalCents: 4000 }], { ...S, minOrderCents: 3900 }).meetsMinimum).toBe(true)
  })

  it("calcula total, adelanto y saldo", () => {
    const t = computeTotals([{ subtotalCents: 3850 }, { subtotalCents: 1500 }], S, { district: inZone })
    expect(t.subtotalCents).toBe(5350)
    expect(t.deliveryFeeCents).toBe(790)
    expect(t.totalCents).toBe(6140)
    expect(t.advanceCents).toBe(3070)
    expect(t.balanceCents).toBe(3070)
  })

  it("suma el ahorro por promociones", () => {
    const t = computeTotals([{ subtotalCents: 1450, regularSubtotalCents: 1600 }, { subtotalCents: 650 }], S)
    expect(t.promoSavingsCents).toBe(150)
  })

  it("aplica saldo a favor sin dejar el total negativo", () => {
    const t = computeTotals([{ subtotalCents: 5000 }], S, { district: inZone, availableCreditsCents: 10000 })
    expect(t.creditsAppliedCents).toBe(5790)
    expect(t.totalCents).toBe(0)
    expect(t.advanceCents).toBe(0)
  })

  it("carrito vacío no cobra delivery", () => {
    expect(computeTotals([], S).deliveryFeeCents).toBe(0)
  })

  it("progreso hacia envío gratis", () => {
    expect(freeShippingProgress(3885, S)).toBe(26)
    expect(freeShippingProgress(20000, S)).toBe(100)
  })
})
