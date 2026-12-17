"use client"

/** Estado efímero de la interfaz (no persistido): carrito, distrito y bienvenida abiertos, producto en detalle, búsqueda y categoría. */

import { create } from "zustand"

/** Valor del filtro de categoría que muestra solo promociones. */
export const PROMO_FILTER = "ofertas"

interface UIState {
  cartOpen: boolean
  districtOpen: boolean
  welcomeOpen: boolean
  detailProductId: string | null
  search: string
  /** "todo", slug de categoría u "ofertas". */
  category: string
  setCartOpen: (open: boolean) => void
  setDistrictOpen: (open: boolean) => void
  setWelcomeOpen: (open: boolean) => void
  openDetail: (productId: string | null) => void
  setSearch: (search: string) => void
  setCategory: (category: string) => void
}

/** Store de estado efímero de la interfaz. */
export const useUI = create<UIState>()((set) => ({
  cartOpen: false,
  districtOpen: false,
  welcomeOpen: false,
  detailProductId: null,
  search: "",
  category: "todo",
  setCartOpen: (cartOpen) => set({ cartOpen }),
  setDistrictOpen: (districtOpen) => set({ districtOpen }),
  setWelcomeOpen: (welcomeOpen) => set({ welcomeOpen }),
  openDetail: (detailProductId) => set({ detailProductId }),
  setSearch: (search) => set({ search }),
  setCategory: (category) => set({ category }),
}))
