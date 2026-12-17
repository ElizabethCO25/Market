/** Ruta /: catálogo semanal (prerenderizado y cacheado). */

import { CatalogView } from "@/components/catalog/catalog-view"

export default function CatalogPage() {
  return (
    <>
      <h1 className="sr-only">Catálogo semanal</h1>
      <CatalogView />
    </>
  )
}
