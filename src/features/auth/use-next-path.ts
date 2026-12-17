"use client"

import { useSearchParams } from "next/navigation"

/** Destino tras ingresar. Solo rutas internas (evita redirecciones abiertas). */
export function useNextPath(fallback = "/"): string {
  const next = useSearchParams().get("next")
  return next && next.startsWith("/") && !next.startsWith("//") ? next : fallback
}
