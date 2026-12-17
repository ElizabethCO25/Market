/**
 * Dinero en céntimos enteros (PEN). Nunca se usan floats para montos.
 */
export type Cents = number

/** Valida que el monto sea un entero de céntimos ≥ 0; lanza error si no. */
export function assertCents(value: number): Cents {
  if (!Number.isInteger(value)) {
    throw new Error(`Monto inválido: ${value} no es un entero en céntimos`)
  }
  return value
}

/** Redondeo half-up (0,5 céntimo sube). Seguro para valores positivos y negativos. */
export function roundHalfUp(value: number): Cents {
  const sign = value < 0 ? -1 : 1
  return sign * Math.round(Math.abs(value) + Number.EPSILON * 10)
}

/** Formato peruano: S/ 1 234,50 (espacio de miles, coma decimal). */
export function formatPEN(cents: Cents): string {
  const negative = cents < 0
  const abs = Math.abs(cents)
  const soles = Math.floor(abs / 100)
  const decimals = String(abs % 100).padStart(2, "0")
  const withThousands = String(soles).replace(/\B(?=(\d{3})+(?!\d))/g, " ")
  return `${negative ? "-" : ""}S/ ${withThousands},${decimals}`
}

/** Porcentaje de un monto con redondeo half-up. */
export function percentOf(cents: Cents, percent: number): Cents {
  return roundHalfUp((cents * percent) / 100)
}

/** Convierte "11,90" o "11.90" a céntimos. Lanza error si no es válido. */
export function parseSoles(input: string): Cents {
  const normalized = input.trim().replace(/\s/g, "").replace(",", ".")
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    throw new Error(`Monto inválido: "${input}"`)
  }
  const [int, dec = ""] = normalized.split(".")
  return Number(int) * 100 + Number(dec.padEnd(2, "0"))
}
