/** Promociones: el panel pide un % de descuento y el precio final se calcula sobre el precio base. */

/** Descuentos permitidos (enteros). Más de 90 % suele ser un error de tipeo. */
export const MIN_DISCOUNT = 1
export const MAX_DISCOUNT = 90

/** Lee el porcentaje escrito en el panel ("15", "15 %", "12,5"). Devuelve null si no es válido. */
export function parseDiscount(input: string): number | null {
  const n = Number(input.replace("%", "").replace(",", ".").trim())
  if (!Number.isFinite(n) || n < MIN_DISCOUNT || n > MAX_DISCOUNT) return null
  return Math.round(n * 10) / 10
}

/** Precio final en céntimos tras aplicar el descuento al precio base (redondeo al céntimo). */
export function discountedCents(baseCents: number, percent: number): number {
  return Math.round((baseCents * (100 - percent)) / 100)
}

/** Porcentaje de descuento que representa un precio promocional ya guardado (para editarlo). */
export function discountPercent(baseCents: number, promoCents: number): number {
  if (baseCents <= 0) return 0
  return Math.round((1 - promoCents / baseCents) * 1000) / 10
}

/** Etiqueta por defecto en la tienda: "15 % OFF". */
export function discountLabel(percent: number): string {
  return `${String(percent).replace(".", ",")} % OFF`
}
