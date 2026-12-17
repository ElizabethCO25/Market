/** Esqueleto de carga de las pantallas del panel. */

import { Skeleton } from "@/components/ui/skeleton"

export function PanelPageSkeleton() {
  return (
    <div className="flex flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8" aria-busy="true" aria-label="Cargando">
      <Skeleton className="h-16 rounded-xl" />
      <Skeleton className="h-24 rounded-xl" />
      <Skeleton className="h-80 rounded-xl" />
    </div>
  )
}
