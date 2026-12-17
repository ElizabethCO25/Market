"use client"

/** Hooks de media queries para alternar comportamientos móvil/desktop. */

import { useSyncExternalStore } from "react"

/** true mientras la media query coincida (se actualiza al redimensionar). */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query)
      mq.addEventListener("change", cb)
      return () => mq.removeEventListener("change", cb)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

/** true en pantallas de 1024 px o más. */
export const useIsDesktop = () => useMediaQuery("(min-width: 1024px)")
