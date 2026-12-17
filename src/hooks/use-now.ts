"use client"

import { useSyncExternalStore } from "react"

/** Minuto actual (timestamp redondeado). null en el servidor para evitar desajustes de hidratación. */
export function useNowMinute(): Date | null {
  const minute = useSyncExternalStore(
    (cb) => {
      const id = setInterval(cb, 15_000)
      return () => clearInterval(id)
    },
    () => Math.floor(Date.now() / 60_000),
    () => null,
  )
  return minute === null ? null : new Date(minute * 60_000)
}
