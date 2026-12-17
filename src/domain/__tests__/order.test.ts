import { describe, expect, it } from "vitest"
import { formatOrderCode, isValidOrderCode } from "../order-code"
import { canTransition, isFinal } from "../order-status"

describe("código de pedido P+YYMMDD-XXX", () => {
  it("usa la fecha de Lima y correlativo diario de 3 dígitos", () => {
    expect(formatOrderCode(new Date("2026-12-20T15:00:00Z"), 1)).toBe("P261220-001")
    // 20/12 00:30 UTC sigue siendo 19/12 en Lima
    expect(formatOrderCode(new Date("2026-12-20T00:30:00Z"), 12)).toBe("P261219-012")
    expect(formatOrderCode(new Date("2026-12-20T15:00:00Z"), 1234)).toBe("P261220-1234")
  })
  it("rechaza correlativos inválidos y valida el formato", () => {
    expect(() => formatOrderCode(new Date(), 0)).toThrow()
    expect(isValidOrderCode("P261220-001")).toBe(true)
    expect(isValidOrderCode("#0001")).toBe(false)
  })
})

describe("estados del pedido", () => {
  it("solo permite transiciones definidas", () => {
    expect(canTransition("RECIBIDO", "ADELANTO_CONFIRMADO")).toBe(true)
    expect(canTransition("RECIBIDO", "ENTREGADO")).toBe(false)
    expect(canTransition("EN_CAMINO", "CANCELADO")).toBe(true)
    expect(canTransition("CANCELADO", "RECIBIDO")).toBe(false)
    expect(isFinal("ENTREGADO")).toBe(true)
  })
})
