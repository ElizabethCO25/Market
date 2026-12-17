/**
 * Lectura cacheada del catálogo (categorías, productos, comunicados) y de los textos legales.
 * Se invalida con la etiqueta `catalog` cuando el panel cambia precios o productos.
 */

import "server-only"
import { cacheLife, cacheTag } from "next/cache"
import type { SellMode } from "@/domain/quantity"
import { demoCatalog, demoLegalDocuments } from "@/data/demo-catalog"
import { getDb, isDemoMode } from "./db"

/** Etiqueta de caché del catálogo; el panel la invalida con `updateTag` al cambiar precios o productos. */
export const CATALOG_TAG = "catalog"

export interface CatalogCategory {
  slug: string
  name: string
  icon: string
}

export interface CatalogProduct {
  id: string
  slug: string
  name: string
  description: string
  origin: string | null
  imageUrl: string | null
  categorySlug: string
  sellMode: SellMode
  unitLabel: string
  unitShort: string
  priceCents: number
  compareAtPriceCents: number | null
  promoLabel: string | null
  minGrams: number
  stepGrams: number
  unitWeightGrams: number
  isAvailable: boolean
  isRecommended: boolean
  isFrequent: boolean
}

export interface Announcement {
  id: string
  eyebrow: string | null
  title: string
  body: string
  icon: string | null
  tone: string
}

export interface Catalog {
  categories: CatalogCategory[]
  products: CatalogProduct[]
  announcements: Announcement[]
  /** Última actualización de precios (ISO). */
  pricesUpdatedAt: string | null
}

/**
 * Catálogo público. Se cachea por minutos y se invalida con revalidateTag(CATALOG_TAG)
 * cuando el panel modifica productos o precios. El precio que se muestra es referencial:
 * el servidor vuelve a calcular todo al registrar el pedido.
 */
export async function getCatalog(): Promise<Catalog> {
  "use cache"
  cacheLife("minutes")
  cacheTag(CATALOG_TAG)
  if (isDemoMode) return demoCatalog()
  const db = getDb()

  const [categories, products, announcements] = await Promise.all([
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { slug: true, name: true, icon: true } }),
    db.product.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        slug: true,
        name: true,
        description: true,
        origin: true,
        imageUrl: true,
        sellMode: true,
        unitLabel: true,
        unitShort: true,
        priceCents: true,
        compareAtPriceCents: true,
        promoLabel: true,
        minGrams: true,
        stepGrams: true,
        unitWeightGrams: true,
        isAvailable: true,
        isRecommended: true,
        isFrequent: true,
        priceUpdatedAt: true,
        category: { select: { slug: true } },
      },
    }),
    db.announcement.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, eyebrow: true, title: true, body: true, icon: true, tone: true },
    }),
  ])

  const latest = products.reduce<Date | null>(
    (acc, p) => (!acc || p.priceUpdatedAt > acc ? p.priceUpdatedAt : acc),
    null,
  )

  return {
    categories,
    announcements,
    pricesUpdatedAt: latest ? latest.toISOString() : null,
     
    products: products.map(({ category, priceUpdatedAt, ...p }) => ({ ...p, categorySlug: category.slug })),
  }
}

/** Textos legales vigentes (cacheados). */
export async function getLegalDocuments() {
  "use cache"
  cacheLife("hours")
  cacheTag("legal")
  if (isDemoMode) return demoLegalDocuments()
  return getDb().legalDocument.findMany({ select: { slug: true, title: true, body: true, updatedAt: true } })
}
