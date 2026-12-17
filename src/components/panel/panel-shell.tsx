"use client"

/** Contexto del panel para abrir y cerrar el menú en móvil. */

import { createContext, useContext, useState } from "react"
import { cn } from "@/lib/utils"

const ShellContext = createContext<{ open: boolean; toggle: () => void; close: () => void }>({
  open: false,
  toggle: () => {},
  close: () => {},
})

export function usePanelShell() {
  return useContext(ShellContext)
}

/**
 * Estructura del panel: menú lateral fijo en desktop (colapsable) y cajón en móvil/tablet.
 */
export function PanelShell({ sidebar, children }: { sidebar: React.ReactNode; children: React.ReactNode }) {
  // El cajón móvil se cierra al elegir una opción del menú (PanelNav llama a close).
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  const toggle = () => {
    if (window.matchMedia("(min-width: 1024px)").matches) setCollapsed((c) => !c)
    else setOpen(!open)
  }

  return (
    <ShellContext.Provider value={{ open, toggle, close: () => setOpen(false) }}>
      <div className="flex min-h-dvh bg-background">
        {open && (
          <button
            type="button"
            aria-label="Cerrar menú"
            className="fixed inset-0 z-40 bg-foreground/30 lg:hidden"
            onClick={() => setOpen(false)}
          />
        )}
        <aside
          id="panel-nav"
          aria-label="Menú del panel"
          className={cn(
            "fixed inset-y-0 left-0 z-50 flex w-[256px] flex-col border-r border-border bg-card px-4 py-5 transition-transform duration-state-change motion-reduce:transition-none",
            open ? "translate-x-0" : "-translate-x-full",
            "lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0",
            collapsed && "lg:hidden",
          )}
        >
          {sidebar}
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">{children}</div>
      </div>
    </ShellContext.Provider>
  )
}
