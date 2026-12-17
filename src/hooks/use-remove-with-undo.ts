"use client"

import { toast } from "sonner"
import { useCart } from "@/stores/cart"

/** Eliminar del carrito con opción de deshacer. */
export function useRemoveWithUndo() {
  const remove = useCart((s) => s.remove)
  const undoRemove = useCart((s) => s.undoRemove)
  return (productId: string, name: string) => {
    remove(productId)
    toast(`Quitaste ${name}`, {
      action: { label: "Deshacer", onClick: () => undoRemove() },
      duration: 6000,
    })
  }
}
