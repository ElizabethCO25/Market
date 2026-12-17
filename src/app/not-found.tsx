/** Página 404. */

import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="font-display text-headline-lg">No encontramos esta página</h1>
      <p className="text-body-md text-muted-foreground">Revisa la dirección o vuelve al catálogo de la semana.</p>
      <Button asChild>
        <Link href="/">Ir al catálogo</Link>
      </Button>
    </main>
  )
}
