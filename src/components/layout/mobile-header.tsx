"use client"

/** Cabecera móvil: marca, distrito y búsqueda. */

import { MapPin, UserRound } from "lucide-react"
import Link from "next/link"
import { useViewer } from "@/features/gateway/provider"
import { Logo } from "@/components/brand/logo"
import { useStore } from "@/components/store/store-provider"
import { useMounted } from "@/hooks/use-mounted"
import { usePreferences } from "@/stores/preferences"
import { useUI } from "@/stores/ui"

export function MobileHeader() {
  const { data: viewer } = useViewer()
  const isSignedIn = !!viewer
  const mounted = useMounted()
  const districtSlug = usePreferences((s) => s.districtSlug)
  const setDistrictOpen = useUI((s) => s.setDistrictOpen)
  const { settings } = useStore()
  const district = settings.districts.find((d) => d.slug === districtSlug)

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75 lg:hidden">
      <div className="flex h-16 items-center justify-between gap-2 px-4 sm:px-6">
        <Logo />
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDistrictOpen(true)}
            className="inline-flex h-11 max-w-[150px] items-center gap-1.5 rounded-full border border-border bg-card px-3 text-label-lg"
            aria-label={`Distrito de entrega: ${mounted && district ? district.name : "sin elegir"}. Cambiar`}
          >
            <MapPin className="size-4 shrink-0 text-verde-bosque" aria-hidden />
            <span className="truncate">{mounted && district ? district.name : "Distrito"}</span>
          </button>
          <Link
            href={isSignedIn ? "/perfil" : "/ingresar"}
            aria-label={isSignedIn ? "Mi perfil" : "Iniciar sesión"}
            className="flex size-11 items-center justify-center rounded-full border border-border bg-card"
          >
            <UserRound className="size-5" aria-hidden />
          </Link>
        </div>
      </div>
    </header>
  )
}
