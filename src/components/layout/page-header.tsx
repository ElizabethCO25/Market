/** Encabezado estándar de páginas de la tienda (título, descripción y volver). */

import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export function PageHeader({ title, description, backHref = "/" }: { title: string; description?: string; backHref?: string }) {
  return (
    <div className="flex flex-col gap-2">
      <Link
        href={backHref}
        className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full pr-3 text-label-lg text-muted-foreground hover:text-foreground lg:hidden"
      >
        <ArrowLeft className="size-5" aria-hidden /> Volver
      </Link>
      <h1 className="font-display text-display-sm lg:text-display-lg">{title}</h1>
      {description && <p className="text-body-md text-muted-foreground">{description}</p>}
    </div>
  )
}
