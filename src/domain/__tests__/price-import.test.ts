/** Pruebas del parser de la carga masiva de precios (CSV): cabeceras, errores, duplicados y alertas. */

import { describe, expect, it } from "vitest"
import { parsePriceCsv, type ImportProduct } from "../price-import"

const products: ImportProduct[] = [
  { id: "1", slug: "palta-fuerte", name: "Palta fuerte", priceCents: 1190, compareAtPriceCents: null, isAvailable: true },
  { id: "2", slug: "fresa", name: "Fresa", priceCents: 1600, compareAtPriceCents: null, isAvailable: true },
]

describe("parsePriceCsv", () => {
  it("lee precios con coma decimal, promoción y disponibilidad", () => {
    const r = parsePriceCsv("slug;precio;precio_regular;disponible\npalta-fuerte;12,50;;si\nfresa;14,50;16,00;no\n", products)
    expect(r.errors).toEqual([])
    expect(r.rows).toHaveLength(2)
    expect(r.rows[0]).toMatchObject({ productId: "1", priceCents: 1250, compareAtPriceCents: null, isAvailable: true })
    expect(r.rows[1]).toMatchObject({ priceCents: 1450, compareAtPriceCents: 1600, isAvailable: false })
  })

  it("rechaza slugs desconocidos, repetidos, precios inválidos y promociones mal formadas", () => {
    const r = parsePriceCsv(
      "slug,precio,precio_regular\nmango,5\npalta-fuerte,abc\nfresa,15,14\nfresa,15\npalta-fuerte,0",
      products,
    )
    expect(r.rows).toHaveLength(0)
    expect(r.errors.map((e) => e.line)).toEqual([2, 3, 4, 5, 6])
  })

  it("exige encabezado y advierte variaciones grandes", () => {
    expect(parsePriceCsv("producto_x;valor\nx;1", products).errors[0].message).toMatch(/encabezado/)
    const r = parsePriceCsv("slug;precio\npalta-fuerte;30", products)
    expect(r.rows[0].warning).toMatch(/Variación/)
  })
})
