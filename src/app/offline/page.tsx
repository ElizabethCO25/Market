import type { Metadata } from "next"

import { brand } from "@/config/brand"

export const metadata: Metadata = { title: "Sin conexión", robots: { index: false } }

/** Respaldo que muestra el service worker cuando no hay red. Estática y sin datos personales. */
export default function OfflinePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="font-display text-headline-lg">Estás sin conexión</h1>
      <p className="max-w-sm text-body-md text-muted-foreground">
        Revisa tu internet y vuelve a intentarlo. Tu carrito queda guardado en este dispositivo.
      </p>
      <a href="./" className="text-label-lg font-semibold text-primary underline underline-offset-4">
        Volver a {brand.name}
      </a>
    </main>
  )
}
