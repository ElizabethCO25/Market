"use client"

/** Botón "Continuar con Google" (OAuth de Supabase). */

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useGateway } from "@/features/gateway/provider"
import { track } from "@/lib/analytics"

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path fill="#4285F4" d="M23.5 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.65z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.9l-3.88-3a7.2 7.2 0 0 1-10.72-3.78H1.34v3.1A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.34 14.32a7.2 7.2 0 0 1 0-4.64v-3.1H1.34a12 12 0 0 0 0 10.84l4-3.1z" />
      <path fill="#EA4335" d="M12 4.77c1.76 0 3.34.6 4.59 1.8l3.43-3.43A12 12 0 0 0 1.34 6.58l4 3.1A7.17 7.17 0 0 1 12 4.77z" />
    </svg>
  )
}

export function GoogleButton({ next, onDone, onError }: { next: string; onDone: () => void; onError: (m: string) => void }) {
  const gateway = useGateway()
  const [pending, setPending] = useState(false)
  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="lg"
        className="w-full"
        disabled={pending}
        onClick={async () => {
          setPending(true)
          track("login", { method: "google" })
          const r = await gateway.signInWithGoogle(next)
          // En modo remoto el navegador sale hacia Google; en demo se ingresa al instante.
          if (!r.ok) {
            setPending(false)
            onError(r.error)
          } else if (gateway.mode === "demo") onDone()
        }}
      >
        <GoogleMark /> Continuar con Google
        <Badge variant="secondary" className="bg-accent text-accent-foreground">
          Más rápido
        </Badge>
      </Button>
      <div className="flex items-center gap-3 text-body-sm text-muted-foreground" aria-hidden>
        <span className="h-px flex-1 bg-border" /> o ingresa con tu correo <span className="h-px flex-1 bg-border" />
      </div>
    </>
  )
}
