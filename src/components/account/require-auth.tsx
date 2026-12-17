"use client"

/** Protege vistas del cliente: si no hay sesión, envía a /ingresar y vuelve al terminar. */

import { usePathname, useRouter } from "next/navigation"
import { useEffect } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import { useViewer } from "@/features/gateway/provider"
import type { Viewer } from "@/features/types"

/** Pantallas con datos personales: si no hay sesión, lleva a ingresar y vuelve después. */
export function RequireAuth({ children }: { children: (viewer: Viewer) => React.ReactNode }) {
  const { data: viewer, isPending } = useViewer()
  const router = useRouter()
  const pathname = usePathname()
  useEffect(() => {
    if (!isPending && !viewer) router.replace(`/ingresar?next=${encodeURIComponent(pathname)}`)
  }, [isPending, viewer, router, pathname])
  if (!viewer) return <PageSkeleton />
  return <>{children(viewer)}</>
}

export function PageSkeleton() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-6 sm:px-6 lg:px-8 lg:py-10" aria-busy="true" aria-label="Cargando">
      <Skeleton className="h-9 w-56" />
      <Skeleton className="h-32 w-full rounded-xl" />
      <Skeleton className="h-48 w-full rounded-xl" />
    </div>
  )
}
