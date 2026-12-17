/** Supabase está configurado si existen la URL y la clave pública. Sin ellas la app corre en modo demo. */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ""
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)
