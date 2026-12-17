"use client"

/** Cabecera desktop: marca, búsqueda, Mi perfil/Iniciar sesión y carrito. */

import { PanelLeftClose, PanelLeftOpen, UserRound } from "lucide-react"
import Link from "next/link"
import { useViewer } from "@/features/gateway/provider"
import { Logo } from "@/components/brand/logo"
import { CartButton } from "@/components/cart/cart-button"
import { SearchField } from "@/components/catalog/search-field"
import { Button } from "@/components/ui/button"
import { useMounted } from "@/hooks/use-mounted"
import { usePreferences } from "@/stores/preferences"

/**
 * Cabecera de marca (desktop). Solo dos acciones: perfil/iniciar sesión y carrito.
 * El resto de opciones vive en el menú lateral, que se puede cerrar sin perder la marca.
 */
export function DesktopHeader() {
  const { data: viewer } = useViewer()
  const isSignedIn = !!viewer
  const mounted = useMounted()
  const sidebarOpen = usePreferences((s) => s.sidebarOpen)
  const toggleSidebar = usePreferences((s) => s.toggleSidebar)
  const open = mounted ? sidebarOpen : true

  return (
    <header className="sticky top-0 z-40 hidden border-b border-border bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75 lg:block">
      <div className="flex h-[72px] items-center gap-6 px-8">
        <div className="flex w-[232px] shrink-0 items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
            aria-controls="side-nav"
          >
            {open ? <PanelLeftClose /> : <PanelLeftOpen />}
          </Button>
          <Logo />
        </div>
        <SearchField className="mx-auto w-full max-w-xl" id="header-search" />
        <div className="flex shrink-0 items-center gap-3">
          <Button variant="outline" asChild>
            <Link href={isSignedIn ? "/perfil" : "/ingresar"}>
              <UserRound />
              {isSignedIn ? "Mi perfil" : "Iniciar sesión"}
            </Link>
          </Button>
          <CartButton />
        </div>
      </div>
    </header>
  )
}
