"use client"

/** Reportar un problema de un pedido: tipo, productos afectados, detalle y solución preferida. */

import { CircleCheck, MessageCircle } from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useState } from "react"
import { PageSkeleton, RequireAuth } from "@/components/account/require-auth"
import { describedBy, Field } from "@/components/forms/field"
import { FormAlert } from "@/components/forms/form-alert"
import { PageHeader } from "@/components/layout/page-header"
import { StickyAction } from "@/components/layout/sticky-action"
import { lineQuantityText } from "@/components/orders/order-parts"
import { StatusBadge } from "@/components/orders/status"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { whatsappUrl } from "@/config/brand"
import { formatPEN } from "@/domain/money"
import { formatLimaShortDay } from "@/domain/schedule"
import { useGateway, useOrder, useRefreshAccount } from "@/features/gateway/provider"
import type { IncidentResolution, IncidentType, OrderDTO } from "@/features/types"
import { track } from "@/lib/analytics"
import { cn } from "@/lib/utils"
import { INCIDENT_TYPE_LABEL, INCIDENT_TYPES, RESOLUTION_LABEL, RESOLUTIONS } from "./incident-labels"

export function ReportPage() {
  return <RequireAuth>{() => <Loader />}</RequireAuth>
}

function Loader() {
  const code = useSearchParams().get("codigo") ?? ""
  const { data: order, isPending } = useOrder(code)
  if (isPending) return <PageSkeleton />
  if (!order) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center sm:px-6">
        <p className="text-title-md">No encontramos ese pedido en tu cuenta.</p>
      </div>
    )
  }
  return <ReportForm order={order} />
}

function ReportForm({ order }: { order: OrderDTO }) {
  const gateway = useGateway()
  const refresh = useRefreshAccount()
  const [type, setType] = useState<IncidentType>("PRODUCTO_FALTANTE")
  const [lines, setLines] = useState<string[]>([])
  const [description, setDescription] = useState("")
  const [resolution, setResolution] = useState<IncidentResolution>("CREDITO")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [done, setDone] = useState<number | null>(null)
  const whatsapp = (n?: number) =>
    whatsappUrl(`Hola, quiero reportar un problema con mi pedido ${order.code}${n ? ` (reporte #INC-${String(n).padStart(3, "0")})` : ""}. Adjunto una foto.`)

  const header = (
    <PageHeader
      title="Reportar un problema"
      description={`Pedido ${order.code} · ${formatLimaShortDay(new Date(order.deliveryDate))}`}
      backHref={`/pedidos/detalle?codigo=${encodeURIComponent(order.code)}`}
    />
  )

  if (done !== null) {
    return (
      <div className="mx-auto flex max-w-xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        {header}
        <section className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6 text-center shadow-card">
          <CircleCheck className="mx-auto size-12 text-primary" aria-hidden />
          <p className="text-label-sm font-semibold text-primary uppercase">Reporte #INC-{String(done).padStart(3, "0")} registrado</p>
          <h2 className="text-headline-md">Recibimos tu reporte</h2>
          <p className="text-body-md text-muted-foreground">
            Nuestro equipo revisará tu caso hoy mismo y te escribirá por WhatsApp para confirmarte la solución.
          </p>
          <dl className="grid gap-2 rounded-lg bg-muted p-4 text-left text-body-md">
            <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Pedido</dt><dd>{order.code} · {formatPEN(order.totalCents)}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Motivo</dt><dd className="text-right">{INCIDENT_TYPE_LABEL[type]}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Solución preferida</dt><dd className="text-right">{RESOLUTION_LABEL[resolution]}</dd></div>
          </dl>
          <div className="grid gap-2">
            <Button asChild variant="outline">
              <Link href={`/pedidos/detalle?codigo=${encodeURIComponent(order.code)}`}>Volver al pedido</Link>
            </Button>
            <Button asChild variant="whatsapp">
              <a href={whatsapp(done)} target="_blank" rel="noopener noreferrer" onClick={() => track("whatsapp_opened", { source: "incidencia" })}>
                <MessageCircle className="size-5" aria-hidden /> Seguir por WhatsApp
              </a>
            </Button>
          </div>
        </section>
      </div>
    )
  }

  const allSelected = lines.length === 0
  return (
    <form
      className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-6 pb-40 sm:px-6 lg:px-8 lg:py-10 lg:pb-10"
      noValidate
      onSubmit={async (e) => {
        e.preventDefault()
        setError(null)
        setPending(true)
        const r = await gateway.reportIncident({ orderCode: order.code, type, affectedLineIds: lines, description, preferredResolution: resolution })
        setPending(false)
        if (!r.ok) return setError(r.error)
        track("incident_reported", { type })
        await refresh()
        setDone(r.data.number)
      }}
    >
      {header}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-card">
        <div>
          <p className="text-title-md">Pedido {order.code}</p>
          <p className="text-body-sm text-muted-foreground">{order.lines.length} productos · Total {formatPEN(order.finalTotalCents ?? order.totalCents)}</p>
        </div>
        <StatusBadge status={order.status} short />
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="text-headline-md">¿Qué ocurrió con tu pedido?</legend>
        <p className="text-body-md text-muted-foreground">Elige la opción que mejor describa el problema.</p>
        <div className="grid gap-2 sm:grid-cols-2" role="radiogroup">
          {INCIDENT_TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              role="radio"
              aria-checked={type === t.value}
              onClick={() => setType(t.value)}
              className={cn(
                "flex items-start gap-3 rounded-lg border bg-card p-4 text-left transition-colors",
                type === t.value ? "border-primary ring-1 ring-primary" : "border-border hover:border-outline",
              )}
            >
              <t.icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
              <span className="flex flex-col">
                <span className="text-label-lg">{t.label}</span>
                <span className="text-body-sm text-muted-foreground">{t.hint}</span>
              </span>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="text-title-md">Productos afectados</legend>
        <p className="text-body-sm text-muted-foreground">Marca uno o más productos del pedido.</p>
        <div className="divide-y divide-border rounded-lg border border-border bg-card px-4">
          <label className="flex min-h-12 items-center gap-3 py-2 text-body-md">
            <Checkbox checked={allSelected} onCheckedChange={() => setLines([])} /> Todo el pedido
          </label>
          {order.lines.map((l) => (
            <label key={l.id} className="flex min-h-12 items-center gap-3 py-2">
              <Checkbox
                checked={lines.includes(l.id)}
                onCheckedChange={(v) => setLines((cur) => (v === true ? [...cur, l.id] : cur.filter((x) => x !== l.id)))}
              />
              <span className="flex flex-col">
                <span className="text-body-md">{l.productName}</span>
                <span className="text-body-sm text-muted-foreground">{lineQuantityText(l)}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <Field id="description" label="Cuéntanos qué pasó" hint="Si tienes una foto, envíala por WhatsApp con el número de reporte.">
        <Textarea
          {...describedBy("description", undefined, true)}
          rows={4}
          placeholder="Ej. Solo llegó 1 atado de culantro en lugar de 2, o la palta llegó golpeada."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </Field>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-title-md">¿Cómo prefieres resolverlo?</legend>
        {RESOLUTIONS.map((r) => (
          <button
            key={r.value}
            type="button"
            role="radio"
            aria-checked={resolution === r.value}
            onClick={() => setResolution(r.value)}
            className={cn(
              "flex min-h-12 items-center justify-between gap-3 rounded-lg border bg-card px-4 py-3 text-left text-body-md",
              resolution === r.value ? "border-primary ring-1 ring-primary" : "border-border hover:border-outline",
            )}
          >
            {r.label}
            {r.badge && <Badge variant="secondary">{r.badge}</Badge>}
          </button>
        ))}
      </fieldset>

      {error && <FormAlert>{error}</FormAlert>}
      <StickyAction className="flex flex-col gap-2 lg:flex-row">
        <Button type="submit" size="lg" className="w-full lg:flex-1" disabled={pending}>
          {pending ? "Enviando…" : "Enviar reporte"}
        </Button>
        <Button asChild variant="ghost" size="lg" className="hidden lg:inline-flex">
          <a href={whatsapp()} target="_blank" rel="noopener noreferrer">
            <MessageCircle className="size-5" aria-hidden /> Escribir directo por WhatsApp
          </a>
        </Button>
      </StickyAction>
    </form>
  )
}
