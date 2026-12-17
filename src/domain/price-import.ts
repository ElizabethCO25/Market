import { type Cents, parseSoles } from "./money"

/**
 * Importación diaria de precios (CSV). Reglas:
 * - Columnas: `slug;precio[;precio_regular][;disponible]` (separador `;` o `,`, encabezado obligatorio).
 * - El precio debe ser mayor a 0; el precio regular, si existe, mayor al precio (promoción).
 * - `disponible` acepta si/no, 1/0, true/false. Vacío = sin cambio.
 * - Un slug no puede repetirse ni ser desconocido.
 * - Variaciones mayores al 50 % se marcan como advertencia para revisión humana.
 * Nada se aplica si hay errores: la importación es todo o nada y se puede revertir.
 */
export const MAX_IMPORT_ROWS = 500
/** Variación de precio (50 %) a partir de la cual la vista previa advierte un posible error de tipeo. */
export const PRICE_CHANGE_WARNING_RATIO = 0.5

export interface ImportProduct {
  id: string
  slug: string
  name: string
  priceCents: Cents
  compareAtPriceCents: Cents | null
  isAvailable: boolean
}

export interface ImportRow {
  line: number
  productId: string
  slug: string
  name: string
  previousPriceCents: Cents
  priceCents: Cents
  compareAtPriceCents: Cents | null
  isAvailable: boolean | null
  warning?: string
}

export interface ImportIssue {
  line: number
  message: string
}

export interface ImportResult {
  rows: ImportRow[]
  errors: ImportIssue[]
}

const HEADER_ALIASES: Record<string, keyof ParsedHeader> = {
  slug: "slug",
  producto: "slug",
  precio: "price",
  price: "price",
  precio_regular: "compareAt",
  regular: "compareAt",
  disponible: "available",
  available: "available",
}

interface ParsedHeader {
  slug: number
  price: number
  compareAt: number
  available: number
}

function splitLine(line: string, sep: string): string[] {
  return line.split(sep).map((c) => c.trim().replace(/^"(.*)"$/, "$1"))
}

function parseBool(value: string): boolean | null | "invalid" {
  const v = value.trim().toLowerCase()
  if (!v) return null
  if (["si", "sí", "1", "true", "disponible"].includes(v)) return true
  if (["no", "0", "false", "agotado"].includes(v)) return false
  return "invalid"
}

/**
 * Valida un CSV de precios contra el catálogo y devuelve cambios, errores y advertencias.
 * No modifica nada: aplicar es otro paso (todo o nada). Ver decisión 0011.
 */
export function parsePriceCsv(text: string, products: ImportProduct[]): ImportResult {
  const errors: ImportIssue[] = []
  const rows: ImportRow[] = []
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/)
  const firstIdx = lines.findIndex((l) => l.trim() !== "")
  if (firstIdx < 0) return { rows, errors: [{ line: 0, message: "El archivo está vacío." }] }

  const headerLine = lines[firstIdx]
  const sep = headerLine.includes(";") ? ";" : ","
  const header: Partial<ParsedHeader> = {}
  splitLine(headerLine, sep).forEach((h, i) => {
    const key = HEADER_ALIASES[h.toLowerCase()]
    if (key && header[key] === undefined) header[key] = i
  })
  if (header.slug === undefined || header.price === undefined) {
    return { rows, errors: [{ line: firstIdx + 1, message: "El encabezado debe incluir las columnas slug y precio." }] }
  }

  const bySlug = new Map(products.map((p) => [p.slug, p]))
  const seen = new Set<string>()
  let count = 0

  for (let i = firstIdx + 1; i < lines.length; i++) {
    const raw = lines[i]
    if (!raw.trim()) continue
    const line = i + 1
    count += 1
    if (count > MAX_IMPORT_ROWS) {
      errors.push({ line, message: `Máximo ${MAX_IMPORT_ROWS} filas por importación.` })
      break
    }
    const cells = splitLine(raw, sep)
    const slug = (cells[header.slug] ?? "").toLowerCase()
    const product = bySlug.get(slug)
    if (!slug) {
      errors.push({ line, message: "Falta el slug del producto." })
      continue
    }
    if (!product) {
      errors.push({ line, message: `No existe un producto con slug "${slug}".` })
      continue
    }
    if (seen.has(slug)) {
      errors.push({ line, message: `El producto "${slug}" está repetido.` })
      continue
    }
    seen.add(slug)

    let price: Cents
    try {
      price = parseSoles(cells[header.price] ?? "")
    } catch {
      errors.push({ line, message: `Precio inválido para "${slug}".` })
      continue
    }
    if (price <= 0) {
      errors.push({ line, message: `El precio de "${slug}" debe ser mayor a 0.` })
      continue
    }

    let compareAt: Cents | null = null
    const rawCompare = header.compareAt !== undefined ? (cells[header.compareAt] ?? "") : ""
    if (rawCompare) {
      try {
        compareAt = parseSoles(rawCompare)
      } catch {
        errors.push({ line, message: `Precio regular inválido para "${slug}".` })
        continue
      }
      if (compareAt <= price) {
        errors.push({ line, message: `El precio regular de "${slug}" debe ser mayor al precio de promoción.` })
        continue
      }
    }

    const available = header.available !== undefined ? parseBool(cells[header.available] ?? "") : null
    if (available === "invalid") {
      errors.push({ line, message: `Disponibilidad inválida para "${slug}" (usa si/no).` })
      continue
    }

    const change = Math.abs(price - product.priceCents) / product.priceCents
    rows.push({
      line,
      productId: product.id,
      slug,
      name: product.name,
      previousPriceCents: product.priceCents,
      priceCents: price,
      compareAtPriceCents: compareAt,
      isAvailable: available,
      warning: change > PRICE_CHANGE_WARNING_RATIO ? `Variación de ${Math.round(change * 100)} % respecto al precio actual.` : undefined,
    })
  }

  if (!rows.length && !errors.length) errors.push({ line: firstIdx + 1, message: "El archivo no tiene filas de precios." })
  return { rows, errors }
}
