import { Hammer } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { PageHeader } from "./page-header"

/** Marcador de rutas que se entregan en el bloque 2 o 3. Evita enlaces rotos mientras tanto. */
export function ComingSoon({ title, description, block }: { title: string; description: string; block: 2 | 3 }) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <PageHeader title={title} />
      <div className="flex flex-col items-start gap-3 rounded-lg border border-border bg-card p-6 shadow-card">
        <span className="flex size-12 items-center justify-center rounded-full bg-accent text-primary">
          <Hammer className="size-6" aria-hidden />
        </span>
        <p className="text-title-md">En construcción</p>
        <p className="text-body-md text-muted-foreground">
          {description} Esta sección se entrega en el bloque {block} del desarrollo.
        </p>
        <Button asChild variant="outline">
          <Link href="/">Volver al catálogo</Link>
        </Button>
      </div>
    </div>
  )
}
