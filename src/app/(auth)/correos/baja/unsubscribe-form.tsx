"use client"

/** Formulario de baja / nueva suscripción. Lee el token de la URL y llama a la Server Action. */

import { CircleCheck } from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useState } from "react"
import { FormAlert } from "@/components/forms/form-alert"
import { Button } from "@/components/ui/button"
import { brand } from "@/config/brand"
import { setEmailOptOutAction } from "@/server/actions/email-preferences"

export function UnsubscribeForm() {
  const token = useSearchParams().get("t") ?? ""
  const [optedOut, setOptedOut] = useState<boolean | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function submit(optOut: boolean) {
    setPending(true)
    setError(null)
    const result = await setEmailOptOutAction(token, optOut)
    setPending(false)
    if (result.ok) setOptedOut(result.data.optedOut)
    else setError(result.error)
  }

  if (!token) {
    return (
      <p className="text-body-md">
        Este enlace está incompleto. Para darte de baja, escríbenos a{" "}
        <a className="font-semibold text-primary underline" href={`mailto:${brand.email}?subject=BAJA`}>
          {brand.email}
        </a>{" "}
        con la palabra BAJA.
      </p>
    )
  }

  if (optedOut === true) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-accent text-primary">
            <CircleCheck className="size-8" aria-hidden />
          </span>
          <p className="text-title-md">Listo, ya no recibirás correos de beneficios y novedades</p>
          <p className="text-body-md text-muted-foreground">Seguirás recibiendo los avisos de tus pedidos y de seguridad de tu cuenta.</p>
        </div>
        <Button variant="outline" size="lg" disabled={pending} onClick={() => submit(false)}>
          Me equivoqué, quiero seguir recibiéndolos
        </Button>
        <Button asChild variant="ghost" size="lg">
          <Link href="/">Ir al catálogo</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {optedOut === false && <FormAlert tone="success">Volviste a suscribirte. Gracias por quedarte.</FormAlert>}
      {error && <FormAlert>{error}</FormAlert>}
      {optedOut !== false && (
        <>
          <p className="text-body-md">
            Dejarás de recibir la bienvenida, los avisos de saldo por referidos y las novedades de {brand.name}.
          </p>
          <Button size="lg" disabled={pending} onClick={() => submit(true)}>
            {pending ? "Procesando…" : "Confirmar la baja"}
          </Button>
        </>
      )}
      <Button asChild variant="outline" size="lg">
        <Link href="/">Volver a la tienda</Link>
      </Button>
    </div>
  )
}
