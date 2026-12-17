"use client"

import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from "@tanstack/react-query"
import { createContext, useContext, useState } from "react"
import { useStore } from "@/components/store/store-provider"
import { isSupabaseConfigured } from "@/lib/supabase/config"
import type { ActionResult } from "../types"
import { createDemoGateway } from "./demo"
import { createRemoteGateway } from "./remote"
import type { Gateway } from "./types"

const GatewayContext = createContext<Gateway | null>(null)

const makeQueryClient = () =>
  new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false } } })
let browserQueryClient: QueryClient | undefined

/**
 * Un solo QueryClient en el navegador: las rutas de ingreso y de tienda viven en layouts
 * distintos y deben compartir la sesión en caché (si no, la tienda conserva "sin sesión"
 * tras iniciar sesión). En el servidor se crea uno por solicitud.
 */
function getQueryClient() {
  if (typeof window === "undefined") return makeQueryClient()
  return (browserQueryClient ??= makeQueryClient())
}

export function GatewayProvider({ children }: { children: React.ReactNode }) {
  const store = useStore()
  // Catálogo y configuración llegan del servidor una vez por carga: el modo demo los lee de aquí.
  const [gateway] = useState<Gateway>(() =>
    isSupabaseConfigured ? createRemoteGateway() : createDemoGateway(() => store),
  )
  const queryClient = getQueryClient()
  return (
    <QueryClientProvider client={queryClient}>
      <GatewayContext.Provider value={gateway}>{children}</GatewayContext.Provider>
    </QueryClientProvider>
  )
}

export function useGateway(): Gateway {
  const g = useContext(GatewayContext)
  if (!g) throw new Error("useGateway debe usarse dentro de <GatewayProvider>")
  return g
}

export const queryKeys = {
  viewer: ["viewer"] as const,
  orders: ["orders"] as const,
  order: (code: string) => ["order", code] as const,
  addresses: ["addresses"] as const,
  standing: ["standing"] as const,
  referrals: ["referrals"] as const,
}

/** Convierte un ActionResult en dato o error para React Query. */
async function unwrap<T>(p: Promise<ActionResult<T>>): Promise<T> {
  const r = await p
  if (!r.ok) throw Object.assign(new Error(r.error), { code: r.code })
  return r.data
}

export function useViewer() {
  const g = useGateway()
  return useQuery({ queryKey: queryKeys.viewer, queryFn: () => g.getViewer(), staleTime: 60_000 })
}

export function useOrders(enabled = true) {
  const g = useGateway()
  return useQuery({ queryKey: queryKeys.orders, queryFn: () => unwrap(g.listOrders()), enabled })
}

export function useOrder(code: string) {
  const g = useGateway()
  return useQuery({ queryKey: queryKeys.order(code), queryFn: () => unwrap(g.getOrder(code)), enabled: !!code })
}

export function useAddresses(enabled = true) {
  const g = useGateway()
  return useQuery({ queryKey: queryKeys.addresses, queryFn: () => unwrap(g.listAddresses()), enabled })
}

export function useStandingOrder(enabled = true) {
  const g = useGateway()
  return useQuery({ queryKey: queryKeys.standing, queryFn: () => unwrap(g.getStandingOrder()), enabled })
}

export function useReferrals(enabled = true) {
  const g = useGateway()
  return useQuery({ queryKey: queryKeys.referrals, queryFn: () => unwrap(g.getReferrals()), enabled })
}

/** Refresca todo lo que depende de la sesión (tras ingresar, salir o cambiar datos). */
export function useRefreshAccount() {
  const qc = useQueryClient()
  return () => qc.invalidateQueries()
}

/**
 * Tras iniciar o cerrar sesión: deja todas las consultas en "pendiente" para que ninguna
 * pantalla decida con la sesión anterior (p. ej. redirigir a /ingresar con un viewer viejo).
 */
export function useResetSession() {
  const qc = useQueryClient()
  return () => qc.resetQueries()
}
