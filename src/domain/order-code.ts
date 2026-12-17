import { limaParts } from "./schedule"

/**
 * Código de pedido: P + YYMMDD (fecha de creación en hora de Lima) + "-" + correlativo diario.
 * Ej.: P261220-001. El correlativo lo asigna el servidor de forma atómica (tabla de contadores).
 */
export const ORDER_CODE_REGEX = /^P\d{6}-\d{3,}$/

/** Clave de fecha del pedido en hora de Lima (`YYMMDD`), usada para el correlativo diario. */
export function orderDateKey(date: Date): string {
  const p = limaParts(date)
  return `${String(p.year % 100).padStart(2, "0")}${String(p.month).padStart(2, "0")}${String(p.day).padStart(2, "0")}`
}

/** Arma el código visible del pedido: `P` + `YYMMDD` + `-` + correlativo de 3+ dígitos (P261220-001). */
export function formatOrderCode(date: Date, sequence: number): string {
  if (!Number.isInteger(sequence) || sequence < 1) {
    throw new Error(`Correlativo inválido: ${sequence}`)
  }
  return `P${orderDateKey(date)}-${String(sequence).padStart(3, "0")}`
}

/** Comprueba el formato del código de pedido antes de buscarlo. */
export function isValidOrderCode(code: string): boolean {
  return ORDER_CODE_REGEX.test(code)
}
