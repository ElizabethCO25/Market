/** Pruebas de cantidades: modos de venta, mínimos, incrementos, límites por línea y formatos. */

import { describe, expect, it } from "vitest"
import { formatGrams, formatQuantity, isValidQuantity, lineSubtotal, orderHint, stepValue, type SellConfig } from "../quantity"

const palta: SellConfig = { sellMode: "BOTH", priceCents: 1190, minGrams: 500, stepGrams: 500, unitWeightGrams: 250 }
const lechuga: SellConfig = { sellMode: "UNIT", priceCents: 420, minGrams: 0, stepGrams: 0, unitWeightGrams: 0 }
const papa: SellConfig = { sellMode: "KG", priceCents: 590, minGrams: 1000, stepGrams: 500, unitWeightGrams: 0 }

describe("quantity", () => {
  it("valida mínimos e incrementos", () => {
    expect(isValidQuantity(palta, { mode: "kg", value: 500 })).toBe(true)
    expect(isValidQuantity(palta, { mode: "kg", value: 750 })).toBe(false)
    expect(isValidQuantity(papa, { mode: "kg", value: 500 })).toBe(false)
    expect(isValidQuantity(papa, { mode: "kg", value: 1500 })).toBe(true)
    expect(isValidQuantity(lechuga, { mode: "kg", value: 500 })).toBe(false)
    expect(isValidQuantity(lechuga, { mode: "unit", value: 2 })).toBe(true)
    expect(isValidQuantity(palta, { mode: "unit", value: 0 })).toBe(false)
  })

  it("calcula subtotales por peso, por unidad y por unidades estimadas", () => {
    expect(lineSubtotal(palta, { mode: "kg", value: 1500 })).toBe(1785)
    expect(lineSubtotal(palta, { mode: "unit", value: 3 })).toBe(893)
    expect(lineSubtotal(lechuga, { mode: "unit", value: 2 })).toBe(840)
  })

  it("incrementa y decrementa respetando el mínimo", () => {
    expect(stepValue(papa, { mode: "kg", value: 1000 }, 1)).toBe(1500)
    expect(stepValue(papa, { mode: "kg", value: 1000 }, -1)).toBe(0)
    expect(stepValue(lechuga, { mode: "unit", value: 1 }, -1)).toBe(0)
  })

  it("formatea cantidades y hints", () => {
    expect(formatGrams(500)).toBe("500 g")
    expect(formatGrams(1500)).toBe("1,5 kg")
    expect(formatGrams(2000)).toBe("2 kg")
    expect(formatQuantity({ mode: "unit", value: 2 })).toBe("2 uds")
    expect(formatQuantity({ mode: "unit", value: 1 }, "atado")).toBe("1 atado")
    expect(orderHint(palta, "Por kilo")).toBe("Mínimo 500 g o 1 un")
    expect(orderHint(papa, "Por kilo")).toBe("Mínimo 1 kg")
    expect(orderHint(lechuga, "Por unidad")).toBe("Por unidad")
  })
})
