import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Logo } from "@/components/brand/logo"
import { DemoNotice } from "./demo-notice"

/**
 * Plantilla de acceso: marca + mensaje a la izquierda (desktop) o arriba (móvil) y
 * la tarjeta del formulario. Igual en ambas versiones, solo cambia la disposición.
 */
export function AuthShell({
  intro,
  title,
  children,
  footer,
}: {
  intro: string
  title: string
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  return (
    <div className="mx-auto grid min-h-dvh w-full max-w-5xl content-center gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_minmax(0,480px)] lg:items-center lg:gap-12 lg:px-8">
      <div className="flex flex-col gap-4">
        <Link
          href="/"
          className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full pr-3 text-label-lg text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-5" aria-hidden /> Volver a la tienda
        </Link>
        <Logo />
        <p className="rounded-lg bg-secondary p-4 text-body-md text-secondary-foreground lg:max-w-sm lg:p-5">{intro}</p>
        <p className="hidden text-body-sm text-muted-foreground lg:block">Compras semanales con entrega dominical en Lima.</p>
      </div>
      <div className="flex flex-col gap-4">
        <section className="flex flex-col gap-5 rounded-xl border border-border bg-card p-5 shadow-card sm:p-7">
          <h1 className="text-headline-md">{title}</h1>
          <DemoNotice />
          {children}
        </section>
        {footer && <div className="text-center text-body-md">{footer}</div>}
        <p className="text-center text-body-sm text-muted-foreground lg:hidden">Compras semanales con entrega dominical en Lima.</p>
      </div>
    </div>
  )
}
