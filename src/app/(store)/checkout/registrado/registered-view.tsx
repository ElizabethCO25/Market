"use client"

/** Confirmación del pedido: código, totales, adelanto y botón para coordinar por WhatsApp. */

import { CircleCheck, MessageCircle } from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { PageSkeleton, RequireAuth } from "@/components/account/require-auth"
import { minus, TotalRow } from "@/components/orders/order-parts"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { brand, whatsappUrl } from "@/config/brand"
import { formatPEN } from "@/domain/money"
import { ORDER_STATUS_LABEL } from "@/domain/order-status"
import { formatLimaShortDay } from "@/domain/schedule"
import { useOrder } from "@/features/gateway/provider"
import { whatsappOrderMessage } from "@/features/orders"
import { track } from "@/lib/analytics"

export function RegisteredPage() {
  return <RequireAuth>{() => <Registered />}</RequireAuth>
}

function Registered() {
  const code = useSearchParams().get("codigo") ?? ""
  const { data: order, isPending, isError } = useOrder(code)
  if (isPending) return <PageSkeleton />
  if (isError || !order) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-16 text-center sm:px-6">
        <p className="text-title-md">No encontramos ese pedido.</p>
        <Button asChild variant="outline">
          <Link href="/pedidos">Ver mis pedidos</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6 px-4 py-8 sm:px-6 lg:py-12">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-accent text-primary">
          <CircleCheck className="size-9" aria-hidden />
        </span>
        <Badge variant="secondary">Estado: {ORDER_STATUS_LABEL[order.status]}</Badge>
        <h1 className="font-display text-display-sm lg:text-display-lg">Pedido {order.code} registrado</h1>
        <p className="text-body-md text-muted-foreground">
          Nos comunicaremos contigo a la brevedad para confirmar tu pedido y coordinar el pago del 50 % de adelanto.
        </p>
      </div>

      <dl className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 shadow-card">
        <TotalRow label="Entrega" value={`${formatLimaShortDay(new Date(order.deliveryDate))} · ${order.deliveryWindow}`} tone="muted" />
        <TotalRow label="Distrito" value={order.districtName} tone="muted" />
        {order.promoSavingsCents > 0 && <TotalRow label="Ahorro por promociones" value={minus(order.promoSavingsCents)} tone="primary" />}
        {order.credits.incidents > 0 && <TotalRow label="Saldo por incidencias" value={minus(order.credits.incidents)} tone="primary" />}
        {order.credits.referrals > 0 && <TotalRow label="Saldo por referidos" value={minus(order.credits.referrals)} tone="primary" />}
        <div className="border-t border-border pt-3">
          <TotalRow label="Total del pedido" value={formatPEN(order.totalCents)} strong />
        </div>
        <div className="rounded-lg bg-accent p-3 text-accent-foreground">
          <TotalRow label={<strong>Adelanto del 50 %</strong>} value={<strong>{formatPEN(order.advanceCents)}</strong>} />
        </div>
      </dl>

      <p className="rounded-lg bg-secondary p-4 text-body-md text-secondary-foreground">
        Mientras coordinamos el adelanto, tu pedido permanece en estado {ORDER_STATUS_LABEL.RECIBIDO}. Si prefieres escribirnos
        primero, hazlo por WhatsApp.
      </p>

      <div className="grid gap-3">
        <Button asChild size="lg" variant="whatsapp">
          <a
            href={whatsappUrl(whatsappOrderMessage(order))}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("whatsapp_opened", { source: "pedido_registrado" })}
          >
            <MessageCircle className="size-5" aria-hidden /> Comunicarme por WhatsApp
          </a>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href={`/pedidos/detalle?codigo=${encodeURIComponent(order.code)}`}>Ver mi pedido</Link>
        </Button>
      </div>
      <p className="text-center text-body-sm text-muted-foreground">Gracias por comprar en {brand.name}.</p>
    </div>
  )
}
