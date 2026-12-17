"use client"

/** Store de los datos de entrega del checkout, persistido en sessionStorage (`market-checkout`) entre pasos. */

import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

export interface DeliveryDetails {
  districtSlug: string
  addressLine: string
  addressReference: string
  contactName: string
  contactPhone: string
  notes: string
  saveAddress: boolean
}

interface CheckoutState {
  delivery: DeliveryDetails | null
  /** Clave de idempotencia del intento actual: se conserva en reintentos y se renueva al terminar. */
  idempotencyKey: string | null
  lastOrderCode: string | null
  setDelivery: (d: DeliveryDetails) => void
  ensureKey: () => string
  complete: (code: string) => void
}

/** Store de entrega del checkout (sessionStorage). */
export const useCheckout = create<CheckoutState>()(
  persist(
    (set, get) => ({
      delivery: null,
      idempotencyKey: null,
      lastOrderCode: null,
      setDelivery: (delivery) => set({ delivery }),
      ensureKey: () => {
        const current = get().idempotencyKey
        if (current) return current
        const key = crypto.randomUUID()
        set({ idempotencyKey: key })
        return key
      },
      complete: (code) => set({ idempotencyKey: null, lastOrderCode: code }),
    }),
    { name: "market-checkout", version: 1, storage: createJSONStorage(() => sessionStorage) },
  ),
)
