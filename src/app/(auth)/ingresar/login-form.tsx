"use client"

/** Formulario de ingreso del cliente (correo + contraseña o Google). Respeta el parámetro `next` para volver al checkout. */

import { Repeat } from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"
import { AuthShell } from "@/components/account/auth-shell"
import { GoogleButton } from "@/components/account/google-button"
import { describedBy, Field } from "@/components/forms/field"
import { FormAlert } from "@/components/forms/form-alert"
import { PasswordInput } from "@/components/forms/password-input"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useStore } from "@/components/store/store-provider"
import { useNextPath } from "@/features/auth/use-next-path"
import { useGateway, useResetSession } from "@/features/gateway/provider"
import { track } from "@/lib/analytics"

export function LoginForm() {
  const gateway = useGateway()
  const router = useRouter()
  const refresh = useResetSession()
  const next = useNextPath()
  const linkError = useSearchParams().get("error") === "enlace"
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(linkError ? "El enlace venció o ya fue usado. Ingresa con tu correo." : null)
  const [pending, setPending] = useState(false)
  const { settings } = useStore()

  const done = async () => {
    await refresh()
    toast.success("Sesión iniciada", { description: "¡Qué bueno verte de nuevo!" })
    router.replace(next)
  }

  return (
    <AuthShell
      title="Iniciar sesión"
      highlights={{
        badge: { icon: Repeat, text: "Pedido fijo semanal disponible" },
        card: { title: `${settings.advancePercent} % adelanto`, body: "Reserva con Yape o Plin y paga el saldo al recibir el domingo." },
        pill: "Compras semanales en Lima Metropolitana",
      }}
      footer={
        <p>
          ¿No tienes cuenta?{" "}
          <Link href={`/registro${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-primary underline-offset-4 hover:underline">
            Crear cuenta
          </Link>
        </p>
      }
    >
      <GoogleButton next={next} onDone={done} onError={setError} />
      <form
        method="post"
        className="flex flex-col gap-4"
        noValidate
        onSubmit={async (e) => {
          e.preventDefault()
          setError(null)
          setPending(true)
          const r = await gateway.signIn(email, password)
          setPending(false)
          if (!r.ok) return setError(r.error)
          track("login", { method: "email" })
          await done()
        }}
      >
        {error && <FormAlert>{error}</FormAlert>}
        <Field id="email" label="Correo electrónico" srOnlyLabel>
          <Input {...describedBy("email")} type="email" autoComplete="email" inputMode="email" placeholder="Correo electrónico" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </Field>
        <Field
          id="password"
          label="Contraseña"
          srOnlyLabel
          action={
            <Link href="/recuperar" className="text-body-sm text-primary underline-offset-4 hover:underline">
              ¿Olvidaste tu contraseña?
            </Link>
          }
        >
          <PasswordInput id="password" autoComplete="current-password" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </Field>
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? "Ingresando…" : "Iniciar sesión"}
        </Button>
      </form>
    </AuthShell>
  )
}
