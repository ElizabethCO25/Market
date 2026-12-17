"use client"

/** Proveedor de la tienda: catálogo, configuración y puerta de datos disponibles para la UI cliente. */

import { createContext, useContext, useMemo } from "react"
import type { StoreSettings } from "@/domain/settings"
import type { Catalog, CatalogProduct } from "@/server/catalog"

interface StoreContextValue {
  catalog: Catalog
  settings: StoreSettings
  productsById: Map<string, CatalogProduct>
}

const StoreContext = createContext<StoreContextValue | null>(null)

export function StoreProvider({
  catalog,
  settings,
  children,
}: {
  catalog: Catalog
  settings: StoreSettings
  children: React.ReactNode
}) {
  const value = useMemo(
    () => ({ catalog, settings, productsById: new Map(catalog.products.map((p) => [p.id, p])) }),
    [catalog, settings],
  )
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error("useStore debe usarse dentro de <StoreProvider>")
  return ctx
}
