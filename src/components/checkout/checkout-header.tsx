/** Encabezado de los pasos del checkout con barra de progreso. */

import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export function CheckoutHeader({ step, title, backHref, backLabel }: { step: 1 | 2; title: string; backHref: string; backLabel: string }) {
  return (
    <div className="flex flex-col gap-1">
      <Link
        href={backHref}
        className="mb-1 inline-flex min-h-11 w-fit items-center gap-2 rounded-full pr-3 text-label-lg text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-5" aria-hidden /> {backLabel}
      </Link>
      <p className="text-label-sm font-semibold text-primary uppercase">Paso {step} de 2</p>
      <h1 className="font-display text-display-sm lg:text-display-lg">{title}</h1>
      <div className="mt-2 flex gap-2" aria-hidden>
        <span className="h-1.5 flex-1 rounded-full bg-primary" />
        <span className={`h-1.5 flex-1 rounded-full ${step === 2 ? "bg-primary" : "bg-border"}`} />
      </div>
    </div>
  )
}
