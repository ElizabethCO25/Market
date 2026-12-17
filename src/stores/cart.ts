"use client"

/**
 * Store del carrito (Zustand) persistido en localStorage (`market-cart`).
 * Guarda el precio al agregar para avisar cambios; nunca se usa como precio final.
 */

import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import type { QuantityMode } from "@/domain/quantity"

export interface CartItem {
  productId: string
  mode: QuantityMode
  /** Gramos (kg) o unidades (unit). */
  value: number
  /** Precio por kg/unidad al agregar; permite avisar cambios de precio. */
  priceCentsAtAdd: number
  addedAt: number
}

interface CartState {
  items: Record<string, CartItem>
  lastRemoved: CartItem | null
  setItem: (item: Omit<CartItem, "addedAt"> & { addedAt?: number }) => void
  remove: (productId: string) => void
  undoRemove: () => void
  acceptPrice: (productId: string, priceCents: number) => void
  clear: () => void
}

/**
 * Carrito persistente en localStorage (sobrevive a recargas, errores y sesión caducada).
 * Nunca es fuente de verdad de precios: el servidor recalcula al registrar el pedido.
 */
export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: {},
      lastRemoved: null,
      setItem: (item) =>
        set((s) => {
          if (item.value <= 0) {
            const { [item.productId]: removed, ...rest } = s.items
            return { items: rest, lastRemoved: removed ?? s.lastRemoved }
          }
          const prev = s.items[item.productId]
          return {
            items: {
              ...s.items,
              [item.productId]: { ...item, addedAt: prev?.addedAt ?? item.addedAt ?? Date.now() },
            },
          }
        }),
      remove: (productId) =>
        set((s) => {
          const { [productId]: removed, ...rest } = s.items
          return { items: rest, lastRemoved: removed ?? null }
        }),
      undoRemove: () => {
        const removed = get().lastRemoved
        if (!removed) return
        set((s) => ({ items: { ...s.items, [removed.productId]: removed }, lastRemoved: null }))
      },
      acceptPrice: (productId, priceCents) =>
        set((s) => {
          const it = s.items[productId]
          if (!it) return s
          return { items: { ...s.items, [productId]: { ...it, priceCentsAtAdd: priceCents } } }
        }),
      clear: () => set({ items: {}, lastRemoved: null }),
    }),
    {
      name: "market-cart",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ items: s.items }),
    },
  ),
)
