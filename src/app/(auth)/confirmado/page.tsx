/**
 * Ruta /confirmado: se muestra después de que la persona pulsa el enlace de verificación del correo.
 * Confirma el éxito con un mensaje claro y ofrece ingresar o ir al catálogo. No requiere sesión.
 */
import { CircleCheck } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { AuthShell } from "@/components/account/auth-shell"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = { title: "Correo confirmado", robots: { index: false } }

export default function ConfirmedPage() {
  return (
    <AuthShell title="Correo confirmado" intro="Tu cuenta ya está activa. Ya puedes pedir frutas y verduras frescas cada domingo.">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-accent text-primary">
          <CircleCheck className="size-8" aria-hidden />
        </span>
        <p className="text-title-md">¡Listo! Tu correo fue confirmado</p>
        <p className="text-body-md text-muted-foreground">Inicia sesión con tu correo y tu contraseña para continuar.</p>
      </div>
      <div className="grid gap-3">
        <Button asChild size="lg">
          <Link href="/ingresar">Iniciar sesión</Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/">Ir al catálogo</Link>
        </Button>
      </div>
    </AuthShell>
  )
}
