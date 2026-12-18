/**
 * Presentaciones de venta: cómo se ofrece un producto en la tienda.
 *
 * El modelo guarda `sellMode` (KG / UNIT / BOTH) + `unitLabel` + `unitShort`. Las presentaciones
 * son combinaciones con nombre para que el panel no dependa de texto libre:
 *  - kilo:          se vende por peso (desde 250 g o 500 g).
 *  - peso-o-unidad: por peso o por unidades con peso estimado.
 *  - unidad:        por unidad (piña, papaya, coliflor).
 *  - atado:         por atado (culantro, perejil, acelga). Se cuenta como unidad.
 *  - paquete:       envase de peso fijo (arándano 500 g, germinados 100 g). Se cuenta como unidad.
 */
import type { SellConfig } from "./quantity"

export type PresentationId = "kilo" | "peso-o-unidad" | "unidad" | "atado" | "paquete"

export interface Presentation {
  id: PresentationId
  /** Texto del selector del panel. */
  label: string
  sellMode: SellConfig["sellMode"]
  unitShort: string
  /** Etiqueta visible en la tienda ("Por atado", "Paquete de 500 g"). */
  unitLabel: (packGrams: number) => string
}

export const PRESENTATIONS: Presentation[] = [
  { id: "kilo", label: "Por kilo (peso)", sellMode: "KG", unitShort: "kg", unitLabel: () => "Por kilo" },
  { id: "peso-o-unidad", label: "Por peso o por unidad", sellMode: "BOTH", unitShort: "kg", unitLabel: () => "Por kilo" },
  { id: "unidad", label: "Por unidad", sellMode: "UNIT", unitShort: "und", unitLabel: () => "Por unidad" },
  { id: "atado", label: "Por atado (hierbas y hojas)", sellMode: "UNIT", unitShort: "atado", unitLabel: () => "Por atado" },
  { id: "paquete", label: "Por paquete de peso fijo (g)", sellMode: "UNIT", unitShort: "paq.", unitLabel: (g) => (g > 0 ? `Paquete de ${g} g` : "Por paquete") },
]

/** Presentación que corresponde a los campos guardados de un producto. */
export function detectPresentation(sellMode: SellConfig["sellMode"], unitShort: string): PresentationId {
  if (sellMode === "KG") return "kilo"
  if (sellMode === "BOTH") return "peso-o-unidad"
  const short = unitShort.trim().toLowerCase()
  if (short === "atado" || short === "atados") return "atado"
  if (short === "paq." || short === "paq" || short === "paquete") return "paquete"
  return "unidad"
}

export function getPresentation(id: PresentationId): Presentation {
  return PRESENTATIONS.find((p) => p.id === id) ?? PRESENTATIONS[0]!
}

/** Nombre de la unidad según la cantidad: 1 ud / 2 uds, 1 atado / 2 atados, 1 paq. / 2 paq. */
export function unitNoun(unitShort: string, count: number): string {
  const short = unitShort.trim()
  const one = count === 1
  if (short === "ud" || short === "und" || short === "") return one ? "ud" : "uds"
  if (short === "atado") return one ? "atado" : "atados"
  return short
}

/** Nombre plural para etiquetas de controles: "unidades", "atados", "paquetes". */
export function unitsWord(unitShort: string): string {
  const short = unitShort.trim()
  if (short === "atado") return "atados"
  if (short === "paq." || short === "paq" || short === "paquete") return "paquetes"
  return "unidades"
}
