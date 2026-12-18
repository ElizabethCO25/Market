/**
 * Ruta /correos/baja?t=…: dejar de recibir correos de beneficios y novedades (Ley 28493).
 * Pide confirmar con un botón para que los escáneres de enlaces no den de baja por error.
 * No requiere sesión: el token firmado del enlace identifica la cuenta.
 */
import type { Metadata } from "next"
import { Suspense } from "react"
import { AuthShell } from "@/components/account/auth-shell"
import { UnsubscribeForm } from "./unsubscribe-form"

export const metadata: Metadata = { title: "Dejar de recibir correos", robots: { index: false } }

export default function UnsubscribePage() {
  return (
    <AuthShell
      title="Dejar de recibir correos"
      intro="Puedes dejar de recibir correos de beneficios y novedades cuando quieras. Los avisos de tus pedidos y de seguridad de tu cuenta se siguen enviando porque son parte del servicio."
    >
      <Suspense fallback={<p className="text-body-md text-muted-foreground">Cargando…</p>}>
        <UnsubscribeForm />
      </Suspense>
    </AuthShell>
  )
}
