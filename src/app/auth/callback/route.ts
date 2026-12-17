import { NextResponse, type NextRequest } from "next/server"
import { getSupabaseServerClient } from "@/lib/supabase/server"
import { ensureProfile } from "@/server/viewer"

/** Solo rutas internas como destino tras ingresar (evita redirecciones abiertas). */
function safeNext(value: string | null): string {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/"
}

/** Retorno de Google y de los enlaces de verificación de correo (flujo PKCE). */
export async function GET(request: NextRequest) {
  const url = new URL(request.url)
  const code = url.searchParams.get("code")
  const next = safeNext(url.searchParams.get("next"))
  if (code) {
    const supabase = await getSupabaseServerClient()
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error && data.user) {
      await ensureProfile(data.user)
      const target = new URL(next, url.origin)
      target.searchParams.set("bienvenida", "1")
      return NextResponse.redirect(target)
    }
  }
  return NextResponse.redirect(new URL("/ingresar?error=enlace", url.origin))
}
