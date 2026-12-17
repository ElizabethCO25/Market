"use client"

/** Cliente de Supabase para el navegador (solo clave publicable). Se usa para Auth del lado del cliente. */

import { createBrowserClient } from "@supabase/ssr"
import type { SupabaseClient } from "@supabase/supabase-js"
import { supabaseAnonKey, supabaseUrl } from "./config"

let client: SupabaseClient | null = null

/** Cliente de navegador (solo clave pública). La sesión vive en cookies que refresca el proxy. */
export function getSupabaseBrowserClient(): SupabaseClient {
  client ??= createBrowserClient(supabaseUrl, supabaseAnonKey)
  return client
}
