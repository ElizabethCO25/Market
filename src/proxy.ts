import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

/**
 * Refresca la sesión de Supabase en cada navegación para que el servidor reciba cookies válidas.
 * Sin Supabase configurado (modo demo) no hace nada.
 */
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return NextResponse.next()

  let response = NextResponse.next({ request })
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet) => {
        for (const { name, value } of toSet) request.cookies.set(name, value)
        response = NextResponse.next({ request })
        for (const { name, value, options } of toSet) response.cookies.set(name, value, options)
      },
    },
  })
  // No colocar lógica entre createServerClient y getUser: getUser valida y refresca el token.
  await supabase.auth.getUser()
  return response
}

/** Rutas donde corre el proxy (todo menos archivos estáticos, fotos e íconos). */
export const config = {
  matcher: ["/((?!_next/static|_next/image|products/|brand/|icon|apple-icon|favicon.ico).*)"],
}
