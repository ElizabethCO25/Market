"use client"

/** Página de error global con opción de reintentar. */

import { RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="font-display text-headline-lg">No pudimos cargar esta página</h1>
      <p className="max-w-md text-body-md text-muted-foreground">
        Puede ser un problema temporal de conexión. Tu pedido sigue guardado en este dispositivo. Intenta de nuevo en unos segundos.
      </p>
      <Button onClick={reset}>
        <RefreshCw /> Reintentar
      </Button>
    </main>
  )
}
