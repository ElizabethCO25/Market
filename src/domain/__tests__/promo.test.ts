import { describe, expect, it } from "vitest"
import { discountedCents, discountLabel, discountPercent, parseDiscount } from "../promo"

describe("promociones por porcentaje", () => {
  it("calcula el precio final sobre el precio base", () => {
    expect(discountedCents(1000, 10)).toBe(900)
    expect(discountedCents(899, 15)).toBe(764) // 764,15 → 764
    expect(discountedCents(1999, 12.5)).toBe(1749)
  })
  it("lee el porcentaje escrito en el panel", () => {
    expect(parseDiscount("15")).toBe(15)
    expect(parseDiscount("15 %")).toBe(15)
    expect(parseDiscount("12,5")).toBe(12.5)
    expect(parseDiscount("0")).toBeNull()
    expect(parseDiscount("95")).toBeNull()
    expect(parseDiscount("abc")).toBeNull()
  })
  it("recupera el porcentaje de una promoción guardada", () => {
    expect(discountPercent(1000, 900)).toBe(10)
    expect(discountPercent(899, 764)).toBe(15)
  })
  it("arma la etiqueta por defecto", () => {
    expect(discountLabel(15)).toBe("15 % OFF")
    expect(discountLabel(12.5)).toBe("12,5 % OFF")
  })
})
