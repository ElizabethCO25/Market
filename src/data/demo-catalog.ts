import type { Catalog } from "@/server/catalog"
import { CATALOG, catalogRow } from "../../prisma/data/catalogo"
import { ANNOUNCEMENTS, CATEGORIES, LEGAL_DOCUMENTS } from "./demo-data"

/** Catálogo en memoria para el modo sin base de datos (vista previa de GitHub Pages). */
export function demoCatalog(): Catalog {
  return {
    categories: CATEGORIES.map(({ slug, name, icon }) => ({ slug, name, icon })),
    announcements: ANNOUNCEMENTS.map((a, i) => ({ id: `demo-${i}`, ...a })),
    pricesUpdatedAt: "2026-12-17T12:30:00.000Z",
    // Vista previa sin base de datos: muestra el catálogo real (mismo origen que la carga en Supabase).
    products: CATALOG.map((item, i) => {
      const p = catalogRow(item, i)
      return {
        id: `demo-${p.slug}`,
        slug: p.slug,
        name: p.name,
        description: p.description,
        origin: null,
        imageUrl: p.imageUrl,
        categorySlug: p.categorySlug,
        sellMode: p.sellMode,
        unitLabel: p.unitLabel,
        unitShort: p.unitShort,
        priceCents: p.priceCents,
        compareAtPriceCents: null,
        promoLabel: null,
        minGrams: p.minGrams,
        stepGrams: p.stepGrams,
        unitWeightGrams: p.unitWeightGrams,
        isAvailable: true,
        isRecommended: false,
        isFrequent: false,
      }
    }),
  }
}

/** Textos legales demo con la forma que devuelve `getLegalDocuments()` (modo sin base de datos). */
export function demoLegalDocuments() {
  return LEGAL_DOCUMENTS.map((d) => ({ ...d, updatedAt: new Date("2026-12-17T12:30:00.000Z") }))
}
