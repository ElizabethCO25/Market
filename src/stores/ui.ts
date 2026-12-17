"use client"

import { create } from "zustand"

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
