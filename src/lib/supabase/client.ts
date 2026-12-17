"use client"

import { createBrowserClient } from "@supabase/ssr"
import type { SupabaseClient } from "@supabase/supabase-js"
import { supabaseAnonKey, supabaseUrl } from "./config"

let client: SupabaseClient | null = null

/** Cliente de navegador (solo clave pública). La sesión vive en cookies que refresca el proxy. */
export function getSupabaseBrowserClient(): SupabaseClient {
  client ??= createBrowserClient(supabaseUrl, supabaseAnonKey)
  return client
}
