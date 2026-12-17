import { roundHalfUp, type Cents } from "./money"

/**
 * Modos de venta (derivados del prototipo de Stitch):
 * - KG: se compra por peso (precio por kg).
 * - UNIT: se compra por unidad/atado/bandeja (precio por presentación).
 * - BOTH: precio por kg, pero el cliente puede elegir peso o número de unidades;
 *   las unidades se convierten a un peso estimado y el saldo se ajusta con el peso real.
 */
export type SellMode = "KG" | "UNIT" | "BOTH"
export type QuantityMode = "kg" | "unit"

export interface SellConfig {
  sellMode: SellMode
  priceCents: Cents
  /** Mínimo en gramos (KG/BOTH). */
  minGrams: number
  /** Incremento en gramos (KG/BOTH). */
  stepGrams: number
  /** Peso aproximado por unidad (solo BOTH). */
  unitWeightGrams: number
}

export interface Quantity {
  mode: QuantityMode
  /** Gramos si mode = kg, unidades si mode = unit. */
  value: number
}

/** Modos de cantidad que admite un producto (peso, unidades o ambos). */
export function allowedModes(config: Pick<SellConfig, "sellMode">): QuantityMode[] {
  if (config.sellMode === "KG") return ["kg"]
  if (config.sellMode === "UNIT") return ["unit"]
  return ["kg", "unit"]
}

/** Modo de cantidad inicial al agregar el producto. */
export function defaultMode(config: Pick<SellConfig, "sellMode">): QuantityMode {
  return config.sellMode === "UNIT" ? "unit" : "kg"
}

/** Cantidad mínima en el modo elegido (gramos o unidades). */
export function minQuantity(config: SellConfig, mode: QuantityMode): number {
  return mode === "kg" ? config.minGrams : 1
}

/** Incremento del control +/− en el modo elegido. */
export function stepQuantity(config: SellConfig, mode: QuantityMode): number {
  return mode === "kg" ? config.stepGrams : 1
}

/** Máximo razonable por línea para evitar errores de tipeo/abuso. */
export const MAX_GRAMS_PER_LINE = 20_000
/** Máximo de unidades por línea de pedido. */
export const MAX_UNITS_PER_LINE = 50

/** Valida mínimo, incremento y máximo de una cantidad para el producto. */
export function isValidQuantity(config: SellConfig, q: Quantity): boolean {
  if (!allowedModes(config).includes(q.mode)) return false
  if (!Number.isInteger(q.value)) return false
  if (q.mode === "kg") {
    if (q.value < config.minGrams || q.value > MAX_GRAMS_PER_LINE) return false
    return (q.value - config.minGrams) % config.stepGrams === 0
  }
  return q.value >= 1 && q.value <= MAX_UNITS_PER_LINE
}

/** Siguiente valor al incrementar (+) o decrementar (-). Devuelve 0 si baja del mínimo. */
export function stepValue(config: SellConfig, q: Quantity, direction: 1 | -1): number {
  const step = stepQuantity(config, q.mode)
  const min = minQuantity(config, q.mode)
  const max = q.mode === "kg" ? MAX_GRAMS_PER_LINE : MAX_UNITS_PER_LINE
  const next = q.value + direction * step
  if (next < min) return 0
  return Math.min(next, max)
}

/** Gramos estimados de una cantidad (para unidades en modo BOTH). */
export function estimatedGrams(config: SellConfig, q: Quantity): number | null {
  if (q.mode === "kg") return q.value
  if (config.sellMode === "BOTH") return q.value * config.unitWeightGrams
  return null
}

/** Subtotal estimado de la línea en céntimos. */
export function lineSubtotal(config: SellConfig, q: Quantity, priceCents = config.priceCents): Cents {
  if (config.sellMode === "UNIT") return priceCents * q.value
  const grams = estimatedGrams(config, q) ?? 0
  return roundHalfUp((priceCents * grams) / 1000)
}

/** Formatea gramos para mostrar (500 g, 1,5 kg). */
export function formatGrams(grams: number): string {
  if (grams < 1000) return `${grams} g`
  const kg = grams / 1000
  const text = Number.isInteger(kg) ? String(kg) : kg.toFixed(1)
  return `${text.replace(".", ",")} kg`
}

/** Formatea una cantidad en su modo (peso o unidades) para mostrar. */
export function formatQuantity(q: Quantity, unitShort = "ud"): string {
  if (q.mode === "kg") return formatGrams(q.value)
  if (unitShort === "ud" || unitShort === "und") return `${q.value} ${q.value === 1 ? "ud" : "uds"}`
  return `${q.value} ${unitShort}`
}

/** Texto de pedido mínimo del card: "Mínimo 500 g o 1 un". */
export function orderHint(config: SellConfig, unitLabel: string): string {
  if (config.sellMode === "BOTH") return `Mínimo ${formatGrams(config.minGrams)} o 1 un`
  if (config.sellMode === "KG") return `Mínimo ${formatGrams(config.minGrams)}`
  return unitLabel
}
