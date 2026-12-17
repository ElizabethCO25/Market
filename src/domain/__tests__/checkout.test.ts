/** Pruebas de `buildOrderDraft`: mínimo, delivery, saldo a favor, agotados y cantidades inválidas. */

import { describe, expect, it } from "vitest"
import { allocateCredits, buildOrderDraft, type PricingProduct } from "../checkout"
import { DEFAULT_SETTINGS } from "../settings"

const palta: PricingProduct = {
  id: "palta", name: "Palta fuerte", unitShort: "un", sellMode: "BOTH", priceCents: 1190,
  compareAtPriceCents: null, minGrams: 500, stepGrams: 500, unitWeightGrams: 250, isAvailable: true,
}
const fresa: PricingProduct = {
  id: "fresa", name: "Fresa", unitShort: "kg", sellMode: "KG", priceCents: 1450,
  compareAtPriceCents: 1600, minGrams: 500, stepGrams: 500, unitWeightGrams: 0, isAvailable: true,
}
const culantro: PricingProduct = {
  id: "culantro", name: "Culantro", unitShort: "atado", sellMode: "UNIT", priceCents: 250,
  compareAtPriceCents: null, minGrams: 0, stepGrams: 0, unitWeightGrams: 0, isAvailable: false,
}
const products = new Map([palta, fresa, culantro].map((p) => [p.id, p]))
const now = new Date("2026-12-16T15:00:00Z") // miércoles en Lima

describe("buildOrderDraft", () => {
  it("recalcula precios, promociones, delivery y fecha de entrega", () => {
    const r = buildOrderDraft({
      items: [
        { productId: "palta", mode: "kg", value: 3000 },
        { productId: "fresa", mode: "kg", value: 1000 },
        { productId: "palta", mode: "kg", value: 99999 }, // duplicado ignorado
      ],
      products, settings: DEFAULT_SETTINGS, districtSlug: "miraflores", now,
    })
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.draft.lines).toHaveLength(2)
    expect(r.draft.totals.subtotalCents).toBe(3570 + 1450)
    expect(r.draft.totals.promoSavingsCents).toBe(150)
    expect(r.draft.totals.deliveryFeeCents).toBe(790)
    expect(r.draft.deliveryDate.toISOString()).toBe("2026-12-20T05:00:00.000Z")
  })

  it("convierte unidades a peso estimado en productos BOTH", () => {
    const r = buildOrderDraft({
      items: [{ productId: "palta", mode: "unit", value: 20 }],
      products, settings: DEFAULT_SETTINGS, districtSlug: "lince", now,
    })
    expect(r.ok && r.draft.lines[0].estimatedGrams).toBe(5000)
  })

  it("rechaza productos agotados, cantidades inválidas y pedidos bajo el mínimo", () => {
    const base = { products, settings: DEFAULT_SETTINGS, districtSlug: "lince", now }
    expect(buildOrderDraft({ ...base, items: [{ productId: "culantro", mode: "unit", value: 2 }] }))
      .toMatchObject({ ok: false, error: { code: "UNAVAILABLE" } })
    expect(buildOrderDraft({ ...base, items: [{ productId: "fresa", mode: "kg", value: 700 }] }))
      .toMatchObject({ ok: false, error: { code: "INVALID_QUANTITY" } })
    expect(buildOrderDraft({ ...base, items: [{ productId: "fresa", mode: "kg", value: 1000 }] }))
      .toMatchObject({ ok: false, error: { code: "BELOW_MINIMUM", missingCents: 4900 - 1450 } })
    expect(buildOrderDraft({ ...base, districtSlug: "lima-norte", items: [{ productId: "fresa", mode: "kg", value: 1000 }] }))
      .toMatchObject({ ok: false, error: { code: "INVALID_DISTRICT" } })
    expect(buildOrderDraft({ ...base, items: [{ productId: "x", mode: "kg", value: 1000 }] }))
      .toMatchObject({ ok: false, error: { code: "UNKNOWN_PRODUCT" } })
  })

  it("aplica saldo a favor (incidencias primero) sin dejar el total negativo", () => {
    const r = buildOrderDraft({
      items: [{ productId: "palta", mode: "kg", value: 5000 }],
      products, settings: DEFAULT_SETTINGS, districtSlug: "miraflores", now,
      credits: { incidents: 1250, referrals: 1500 },
    })
    expect(r.ok).toBe(true)
    if (!r.ok) return
    // 5 kg × 11,90 = 59,50 + 7,90 delivery = 67,40 − 27,50 = 39,90
    expect(r.draft.totals.totalCents).toBe(3990)
    expect(r.draft.totals.advanceCents).toBe(1995)
    expect(r.draft.credits).toEqual({ incidents: 1250, referrals: 1500 })
  })

  it("reparte el saldo aplicado parcialmente", () => {
    expect(allocateCredits(2000, { incidents: 1250, referrals: 1500 })).toEqual({ incidents: 1250, referrals: 750 })
    expect(allocateCredits(0, { incidents: 1250, referrals: 1500 })).toEqual({ incidents: 0, referrals: 0 })
  })
})
