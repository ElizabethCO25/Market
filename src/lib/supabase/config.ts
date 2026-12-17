/** Supabase está configurado si existen la URL y la clave pública. Sin ellas la app corre en modo demo. */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""
/** Clave publicable de Supabase (segura para el navegador). */
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ""
/** false en la vista previa estática: la app usa el modo demo. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)
