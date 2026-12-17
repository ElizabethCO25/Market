"use client"

import { useEffect } from "react"

/** Registra el service worker solo en producción (en desarrollo rompería el HMR). */
export function RegisterServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return
    const base = process.env.NEXT_PUBLIC_BASE_PATH || ""
    navigator.serviceWorker.register(`${base}/sw.js`, { scope: `${base}/` }).catch(() => {})
  }, [])
  return null
}
