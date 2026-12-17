"use client"

import { useSyncExternalStore } from "react"

const subscribe = () => () => {}

/** true solo en el cliente tras hidratar (evita desajustes con estado persistido en localStorage). */
export function useMounted(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
}
