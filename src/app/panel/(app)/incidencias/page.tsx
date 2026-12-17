/** Panel → Incidencias: reportes de clientes con filtros y detalle para resolver. */

import { MessageCircle, Zap } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { INCIDENT_TYPE_LABEL, RESOLUTION_LABEL } from "@/app/(store)/pedidos/reportar/incident-labels"
import { Card, EmptyState, FilterChip, td, th, withParams } from "@/components/panel/filters"
import { PanelPageSkeleton } from "@/components/panel/page-skeleton"
import { PanelContent, PanelHeader } from "@/components/panel/panel-header"
import { SearchFilters } from "@/components/panel/search-filters"
import { Tag } from "@/components/panel/status-pill"
import { customerWhatsappUrl } from "@/config/brand"
import { formatPEN } from "@/domain/money"
import { formatGrams } from "@/domain/quantity"
import { formatLimaShortDay, formatRemaining, fromDbDate } from "@/domain/schedule"
import type { Prisma } from "@/generated/prisma/client"
import { getDb } from "@/server/db"
import { hasRole, requireStaffPage } from "@/server/staff"
import { ResolveForm } from "./resolve-form"

export const metadata: Metadata = { title: "Incidencias de pedidos" }

type SP = Record<string, string | string[] | undefined>
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)
const STATUS = {
  ABIERTA: { label: "Pendiente", tone: "kraft" },
  EN_REVISION: { label: "En revisión", tone: "kraft" },
  RESUELTA: { label: "Resuelto", tone: "green" },
  RECHAZADA: { label: "Rechazado", tone: "muted" },
} as const
const ticket = (n: number) => `INC-${String(n).padStart(3, "0")}`

export default function Page({ searchParams }: PageProps<"/panel/incidencias">) {
  return (
    <Suspense fallback={<PanelPageSkeleton />}>
      <IncidentsBoard searchParams={searchParams} />
    </Suspense>
  )
}

async function IncidentsBoard({ searchParams }: { searchParams: Promise<SP> }) {
  const staff = await requireStaffPage()
  const sp = await searchParams
  const current = { q: one(sp.q), motivo: one(sp.motivo), estado: one(sp.estado), id: one(sp.id) }
  const db = getDb()
  const where: Prisma.IncidentWhereInput = {}
  if (current.motivo && current.motivo in INCIDENT_TYPE_LABEL) where.type = current.motivo as keyof typeof INCIDENT_TYPE_LABEL
  if (current.estado && current.estado in STATUS) where.status = current.estado as keyof typeof STATUS
  const q = current.q?.trim()
  if (q) {
    const n = Number(q.replace(/\D/g, ""))
    where.OR = [
      { order: { code: { contains: q.toUpperCase() } } },
      { order: { contactName: { contains: q, mode: "insensitive" } } },
      ...(n ? [{ number: n }] : []),
    ]
  }
  const [list, complaints] = await Promise.all([
    db.incident.findMany({ where, include: { order: { include: { lines: true } } }, orderBy: [{ status: "asc" }, { createdAt: "desc" }], take: 200 }),
    db.complaint.count(),
  ])
  const selected = list.find((i) => i.id === current.id) ?? list[0]
  const isAdmin = hasRole(staff, "ADMINISTRADORA")

  return (
    <>
      <PanelHeader title="Incidencias de pedidos" subtitle="Reportes de clientes sobre faltantes, estado de productos o diferencias de peso">
        <FilterChip href="/panel/incidencias" active>
          Incidencias ({list.length})
        </FilterChip>
        {isAdmin && (
          <FilterChip href="/panel/reclamos" active={false}>
            Libro de reclamaciones ({complaints})
          </FilterChip>
        )}
      </PanelHeader>
      <PanelContent>
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_440px]">
          <div className="flex min-w-0 flex-col gap-4">
            <Card className="p-4">
              <SearchFilters
                placeholder="Buscar por INC, pedido o cliente…"
                count={`${list.length} incidencias`}
                selects={[
                  { name: "motivo", label: "Todos los motivos", options: Object.entries(INCIDENT_TYPE_LABEL).map(([v, l]) => ({ value: v, label: l })) },
                  { name: "estado", label: "Todos los estados", options: Object.entries(STATUS).map(([v, s]) => ({ value: v, label: s.label })) },
                ]}
              />
            </Card>
            <Card className="overflow-hidden">
              {list.length === 0 ? (
                <EmptyState title="No hay incidencias con estos filtros">Las incidencias llegan desde “Reportar un problema” en Mis pedidos.</EmptyState>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px]">
                    <thead className="border-b border-border bg-muted/40">
                      <tr>
                        <th className={th}>Ticket</th>
                        <th className={th}>Pedido / Cliente</th>
                        <th className={th}>Motivo</th>
                        <th className={th}>Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {list.map((i) => (
                        <tr key={i.id} className={i.id === selected?.id ? "bg-verde-suave/20" : "hover:bg-muted/40"}>
                          <td className={td}>
                            <Link href={withParams("/panel/incidencias", current, { id: i.id })} scroll={false} className="font-semibold text-primary hover:underline">
                              #{ticket(i.number)}
                            </Link>
                          </td>
                          <td className={td}>
                            {i.order.code}
                            <span className="block text-body-sm text-muted-foreground">{i.order.contactName}</span>
                          </td>
                          <td className={`${td} max-w-[220px] truncate`}>{INCIDENT_TYPE_LABEL[i.type]}</td>
                          <td className={td}>
                            <Tag tone={STATUS[i.status].tone}>{STATUS[i.status].label}</Tag>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </div>
          {selected && (
            <Card className="flex flex-col gap-4 p-5 xl:sticky xl:top-24">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-headline-md">Incidencia #{ticket(selected.number)}</h2>
                  <p className="text-body-sm text-muted-foreground">
                    Pedido {selected.order.code} · {formatLimaShortDay(fromDbDate(selected.order.deliveryDate))} · Reportado hace{" "}
                    {formatRemaining(selected.createdAt, new Date())}
                  </p>
                </div>
                <Tag tone={STATUS[selected.status].tone}>{STATUS[selected.status].label}</Tag>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-xl border border-border p-4">
                <div>
                  <p className="text-label-sm text-muted-foreground">Cliente</p>
                  <p className="text-title-md">
                    {selected.order.contactName} · {selected.order.districtName}
                  </p>
                  <p className="text-body-sm text-muted-foreground">
                    {selected.order.contactPhone} · Total pedido {formatPEN(selected.order.finalTotalCents ?? selected.order.totalCents)}
                  </p>
                </div>
                <a
                  href={customerWhatsappUrl(selected.order.contactPhone, `Hola, te escribimos por tu reporte del pedido ${selected.order.code}.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-whatsapp px-4 text-label-lg text-white"
                >
                  <MessageCircle className="size-4" aria-hidden /> WhatsApp
                </a>
              </div>
              <div>
                <p className="mb-2 text-label-sm text-muted-foreground">Producto reportado y motivo</p>
                <ul className="flex flex-col gap-2">
                  {selected.order.lines
                    .filter((l) => selected.affectedLineIds.includes(l.id))
                    .map((l) => (
                      <li key={l.id} className="rounded-lg border border-border p-3 text-body-md">
                        <span className="text-title-md">{l.productName}</span> ({l.quantityMode === "KG" ? formatGrams(l.quantity) : `${l.quantity} ${l.unitShort}`} ·{" "}
                        {formatPEN(l.subtotalCents)})
                        <span className="block text-body-sm text-muted-foreground">Motivo: {INCIDENT_TYPE_LABEL[selected.type]}</span>
                      </li>
                    ))}
                </ul>
              </div>
              {selected.description && <p className="rounded-lg bg-muted/50 p-3 text-body-md">&ldquo;{selected.description}&rdquo;</p>}
              <p className="flex items-center gap-2 text-body-md">
                <Zap className="size-4 text-verde-bosque" aria-hidden /> Solución preferida: <strong>{RESOLUTION_LABEL[selected.preferredResolution]}</strong>
              </p>
              {selected.status === "RESUELTA" || selected.status === "RECHAZADA" ? (
                <p className="rounded-lg bg-verde-suave/20 p-3 text-body-md">{selected.resolutionNote ?? "Incidencia cerrada."}</p>
              ) : (
                <ResolveForm
                  id={selected.id}
                  preferred={selected.preferredResolution}
                  suggestedCents={selected.order.lines.filter((l) => selected.affectedLineIds.includes(l.id)).reduce((a, l) => a + l.subtotalCents, 0)}
                />
              )}
            </Card>
          )}
        </div>
      </PanelContent>
    </>
  )
}
