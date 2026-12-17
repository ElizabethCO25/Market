import type { Catalog } from "@/server/catalog"
import { ANNOUNCEMENTS, CATEGORIES, LEGAL_DOCUMENTS, PRODUCTS, toProductInput } from "./demo-data"

/** Catálogo demo en memoria (modo sin base de datos). Mismos datos que el seed. */
export function demoCatalog(): Catalog {
  return {
    categories: CATEGORIES.map(({ slug, name, icon }) => ({ slug, name, icon })),
    announcements: ANNOUNCEMENTS.map((a, i) => ({ id: `demo-${i}`, ...a })),
    pricesUpdatedAt: "2026-12-17T12:30:00.000Z",
    products: PRODUCTS.map((row, i) => {
      const p = toProductInput(row, i)
      return {
        id: `demo-${p.slug}`,
        slug: p.slug,
        name: p.name,
        description: p.description,
        origin: p.origin,
        imageUrl: p.imageUrl,
        categorySlug: row.category,
        sellMode: p.sellMode,
        unitLabel: p.unitLabel,
        unitShort: p.unitShort,
        priceCents: p.priceCents,
        compareAtPriceCents: p.compareAtPriceCents,
        promoLabel: p.promoLabel,
        minGrams: p.minGrams,
        stepGrams: p.stepGrams,
        unitWeightGrams: p.unitWeightGrams,
        isAvailable: p.isAvailable,
        isRecommended: p.isRecommended,
        isFrequent: p.isFrequent,
      }
    }),
  }
}

/** Textos legales demo con la forma que devuelve `getLegalDocuments()` (modo sin base de datos). */
export function demoLegalDocuments() {
  return LEGAL_DOCUMENTS.map((d) => ({ ...d, updatedAt: new Date("2026-12-17T12:30:00.000Z") }))
}
