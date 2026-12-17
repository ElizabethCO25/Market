"use client"

/** Tarjeta resumen del pedido fijo: estado, próxima entrega y total estimado. */

import { CalendarSync, ChevronRight } from "lucide-react"
import Link from "next/link"
import { useStore } from "@/components/store/store-provider"
import { Button } from "@/components/ui/button"
import { formatPEN } from "@/domain/money"
import { cutoffLabel, formatLimaShortDay, nextDeliveryDate } from "@/domain/schedule"
import { useStandingOrder } from "@/features/gateway/provider"
import { useStandingEstimate } from "@/hooks/use-standing-estimate"

/** Resumen del pedido fijo para "Mis pedidos". */
export function StandingSummaryCard() {
  const { data: standing, isPending } = useStandingOrder()
  const { settings } = useStore()
  const estimate = useStandingEstimate(standing?.items ?? [], standing?.districtSlug ?? null)
  if (isPending) return null
  const next = nextDeliveryDate(new Date(), settings)
  const skipped = standing?.skipDate && standing.skipDate.slice(0, 10) === next.toISOString().slice(0, 10)

  return (
    <aside className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 shadow-card lg:sticky lg:top-24">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
          <CalendarSync className="size-5" aria-hidden />
        </span>
        <div>
          <h2 className="text-title-md">Pedido fijo semanal</h2>
          <p className="text-body-sm text-muted-foreground">
            {!standing
              ? "Recibe tu lista habitual cada domingo sin volver a armarla."
              : standing.isPaused
                ? "Pausado"
                : skipped
                  ? `Activo · saltas el ${formatLimaShortDay(next)}`
                  : `Activo · cada domingo`}
          </p>
        </div>
      </div>
      {standing && !standing.isPaused && !skipped && (
        <p className="text-body-sm">
          Próxima entrega: {formatLimaShortDay(next)} · Se confirma {cutoffLabel(settings)}
        </p>
      )}
      {standing && standing.items.length > 0 && (
        <p className="flex justify-between text-body-md">
          <span className="text-muted-foreground">{standing.items.length} productos · estimado</span>
          <span className="font-semibold tabular-nums">{formatPEN(estimate.totals.subtotalCents)}</span>
        </p>
      )}
      <Button asChild variant="outline">
        <Link href="/pedido-fijo">
          {standing ? "Editar lista" : "Crear mi pedido fijo"} <ChevronRight className="size-4" aria-hidden />
        </Link>
      </Button>
    </aside>
  )
}
