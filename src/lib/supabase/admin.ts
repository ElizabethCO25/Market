import "server-only"
import { createClient } from "@supabase/supabase-js"
import { supabaseUrl } from "./config"

/**
 * Cliente con service role. SOLO en el servidor y solo para Storage (subir fotos de productos).
 * Nunca se importa desde componentes de cliente; la clave no lleva prefijo NEXT_PUBLIC_.
 */
export function getSupabaseAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!supabaseUrl || !key) return null
  return createClient(supabaseUrl, key, { auth: { persistSession: false, autoRefreshToken: false } })
}

/** Bucket público de fotos de productos en Supabase Storage. */
export const PRODUCT_BUCKET = "productos"
