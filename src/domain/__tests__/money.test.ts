/** Pruebas de dinero en céntimos: redondeo half-up, conversión desde soles y formato S/. */

import { describe, expect, it } from "vitest"
import { formatPEN, parseSoles, percentOf, roundHalfUp } from "../money"

describe("money", () => {
  it("formatea soles con espacio de miles y coma decimal", () => {
    expect(formatPEN(123450)).toBe("S/ 1 234,50")
    expect(formatPEN(790)).toBe("S/ 7,90")
    expect(formatPEN(0)).toBe("S/ 0,00")
    expect(formatPEN(-150)).toBe("-S/ 1,50")
    expect(formatPEN(123456789)).toBe("S/ 1 234 567,89")
  })

  it("redondea half-up", () => {
    expect(roundHalfUp(962.5)).toBe(963)
    expect(roundHalfUp(962.49)).toBe(962)
    expect(roundHalfUp(-962.5)).toBe(-963)
  })

  it("calcula el 50 % del total como en el diseño (S/ 19,25 → S/ 9,63)", () => {
    expect(percentOf(1925, 50)).toBe(963)
  })

  it("parsea montos en soles", () => {
    expect(parseSoles("11,90")).toBe(1190)
    expect(parseSoles("7.9")).toBe(790)
    expect(parseSoles("149")).toBe(14900)
    expect(() => parseSoles("1,234")).toThrow()
    expect(() => parseSoles("abc")).toThrow()
  })
})
