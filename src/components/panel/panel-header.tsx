"use client"

/** Encabezado y contenedor de contenido de las pantallas del panel. */

import { PanelLeft } from "lucide-react"
import { usePanelShell } from "./panel-shell"

export function PanelHeader({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle?: React.ReactNode
  children?: React.ReactNode
}) {
  const { toggle, open } = usePanelShell()
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85">
      <div className="flex flex-col gap-3 px-4 py-3 sm:px-6 lg:px-8 lg:py-4 2xl:flex-row 2xl:items-center 2xl:justify-between">
        <div className="flex min-w-0 shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={toggle}
            aria-controls="panel-nav"
            aria-expanded={open}
            aria-label="Mostrar u ocultar menú"
            className="grid size-11 shrink-0 place-items-center rounded-full bg-muted text-foreground hover:bg-secondary"
          >
            <PanelLeft className="size-5" aria-hidden />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-headline-md">{title}</h1>
            {subtitle && <p className="truncate text-body-sm text-muted-foreground">{subtitle}</p>}
          </div>
        </div>
        {children && <div className="flex min-w-0 flex-wrap items-center gap-2 2xl:justify-end">{children}</div>}
      </div>
    </header>
  )
}

/** Contenedor de contenido del panel con márgenes responsive. */
export function PanelContent({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <main id="contenido" className={`flex flex-1 flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-6 ${className}`}>{children}</main>
}
