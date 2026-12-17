/** Panel → Reclamos (solo administración): hojas, plazos y respuestas. */

import { TriangleAlert } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { Card, EmptyState, FilterChip, td, th, withParams } from "@/components/panel/filters"
import { PanelPageSkeleton } from "@/components/panel/page-skeleton"
import { PanelContent, PanelHeader } from "@/components/panel/panel-header"
import { SearchFilters } from "@/components/panel/search-filters"
import { Tag } from "@/components/panel/status-pill"
import { formatPEN } from "@/domain/money"
import { formatLimaDate } from "@/domain/schedule"
import type { Prisma } from "@/generated/prisma/client"
import { getDb } from "@/server/db"
import { requireStaffPage } from "@/server/staff"
import { ComplaintResponse } from "./complaint-response"

export const metadata: Metadata = { title: "Libro de reclamaciones" }

type SP = Record<string, string | string[] | undefined>
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)
const STATUS = {
  RECIBIDO: { label: "Recibido", tone: "kraft" },
  EN_ATENCION: { label: "En atención", tone: "kraft" },
  RESPONDIDO: { label: "Respondido", tone: "green" },
  CERRADO: { label: "Cerrado", tone: "muted" },
} as const
const DAY = 86_400_000
const nowMs = () => Date.now()

export default function Page({ searchParams }: PageProps<"/panel/reclamos">) {
  return (
    <Suspense fallback={<PanelPageSkeleton />}>
      <ComplaintsBoard searchParams={searchParams} />
    </Suspense>
  )
}

async function ComplaintsBoard({ searchParams }: { searchParams: Promise<SP> }) {
  await requireStaffPage("ADMINISTRADORA")
  const sp = await searchParams
  const current = { vista: one(sp.vista), q: one(sp.q), tipo: one(sp.tipo), estado: one(sp.estado), id: one(sp.id) }
  const db = getDb()
  const where: Prisma.ComplaintWhereInput = {}
  if (current.tipo === "RECLAMO" || current.tipo === "QUEJA") where.kind = current.tipo
  if (current.estado && current.estado in STATUS) where.status = current.estado as keyof typeof STATUS
  if (current.q) where.OR = [{ sheetNumber: { contains: current.q.toUpperCase() } }, { consumerName: { contains: current.q, mode: "insensitive" } }]
  const [all, openIncidents] = await Promise.all([
    db.complaint.findMany({ where, orderBy: { createdAt: "desc" }, take: 200 }),
    db.incident.count({ where: { status: { in: ["ABIERTA", "EN_REVISION"] } } }),
  ])
  const now = nowMs()
  const open = (c: (typeof all)[number]) => c.status === "RECIBIDO" || c.status === "EN_ATENCION"
  const daysLeft = (c: (typeof all)[number]) => Math.ceil((c.dueAt.getTime() - now) / DAY)
  const dueSoon = all.filter((c) => open(c) && daysLeft(c) <= 5)
  const list = current.vista === "por-vencer" ? dueSoon : all
  const selected = list.find((c) => c.id === current.id) ?? list[0]

  return (
    <>
      <PanelHeader title="Libro de reclamaciones" subtitle="Plazo legal de respuesta: 30 días calendario. Los registros no se eliminan.">
        <FilterChip href="/panel/incidencias" active={false}>
          Incidencias ({openIncidents})
        </FilterChip>
        <FilterChip href={withParams("/panel/reclamos", current, { vista: undefined, id: undefined })} active={current.vista !== "por-vencer"}>
          Todos ({all.length})
        </FilterChip>
        <FilterChip href={withParams("/panel/reclamos", current, { vista: "por-vencer", id: undefined })} active={current.vista === "por-vencer"}>
          Por vencer ({dueSoon.length})
        </FilterChip>
      </PanelHeader>
      <PanelContent>
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_480px]">
          <div className="flex min-w-0 flex-col gap-4">
            <Card className="p-4">
              <SearchFilters
                placeholder="Buscar por hoja (LR-2026-001) o consumidor…"
                count={`${list.length} registros`}
                selects={[
                  { name: "tipo", label: "Todos los tipos", options: [{ value: "RECLAMO", label: "Reclamo" }, { value: "QUEJA", label: "Queja" }] },
                  { name: "estado", label: "Todos los estados", options: Object.entries(STATUS).map(([v, s]) => ({ value: v, label: s.label })) },
                ]}
              />
            </Card>
            <Card className="overflow-hidden">
              {list.length === 0 ? (
                <EmptyState title="No hay hojas de reclamación con estos filtros" />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px]">
                    <thead className="border-b border-border bg-muted/40">
                      <tr>
                        <th className={th}>Hoja</th>
                        <th className={th}>Fecha</th>
                        <th className={th}>Tipo</th>
                        <th className={th}>Estado</th>
                        <th className={th}>Plazo</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {list.map((c) => {
                        const left = daysLeft(c)
                        return (
                          <tr key={c.id} className={c.id === selected?.id ? "bg-verde-suave/20" : "hover:bg-muted/40"}>
                            <td className={td}>
                              <Link href={withParams("/panel/reclamos", current, { id: c.id })} scroll={false} className="font-semibold text-primary hover:underline">
                                {c.sheetNumber}
                              </Link>
                            </td>
                            <td className={`${td} text-muted-foreground`}>{formatLimaDate(c.createdAt)}</td>
                            <td className={td}>{c.kind === "RECLAMO" ? "Reclamo" : "Queja"}</td>
                            <td className={td}>
                              <Tag tone={STATUS[c.status].tone}>{STATUS[c.status].label}</Tag>
                            </td>
                            <td className={td}>
                              {!open(c) ? (
                                <span className="text-muted-foreground">{c.status === "CERRADO" ? "Cerrado" : "Respondido"}</span>
                              ) : left <= 5 ? (
                                <span className="inline-flex items-center gap-1 text-destructive">
                                  <TriangleAlert className="size-4" aria-hidden /> {left < 0 ? `Vencido hace ${-left} d` : `Quedan ${left} d`}
                                </span>
                              ) : (
                                <span className="text-muted-foreground">Quedan {left} d</span>
                              )}
                            </td>
                          </tr>
                        )
                      })}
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
                  <h2 className="text-headline-md">Hoja {selected.sheetNumber}</h2>
                  <p className="text-body-sm text-muted-foreground">
                    {selected.kind === "RECLAMO" ? "Reclamo" : "Queja"} {selected.orderCode ? `· Pedido ${selected.orderCode}` : ""} · {formatLimaDate(selected.createdAt)}
                  </p>
                </div>
                {open(selected) && daysLeft(selected) <= 5 ? (
                  <span className="rounded-full bg-destructive px-3 py-1 text-label-sm text-white">Quedan {Math.max(0, daysLeft(selected))} días</span>
                ) : (
                  <Tag tone={STATUS[selected.status].tone}>{STATUS[selected.status].label}</Tag>
                )}
              </div>
              <div className="rounded-xl border border-border bg-muted/30 p-4 text-body-sm">
                <p className="text-label-sm text-muted-foreground">Consumidor</p>
                <p className="text-title-md">
                  {selected.consumerName} · {selected.documentType} {selected.documentNumber}
                </p>
                <p className="text-muted-foreground">
                  {selected.email}
                  {selected.phone ? ` · ${selected.phone}` : ""}
                  {selected.amountCents ? ` · Monto reclamado: ${formatPEN(selected.amountCents)}` : ""}
                </p>
                {selected.isMinor && <p className="mt-1">Menor de edad · Apoderado: {selected.guardianName ?? "—"}</p>}
              </div>
              <div className="text-body-md">
                <p className="text-label-sm text-muted-foreground">Bien contratado</p>
                <p>
                  {selected.goodType}: {selected.goodDescription}
                </p>
                <p className="mt-3 text-label-sm text-muted-foreground">Detalle</p>
                <p className="whitespace-pre-line">{selected.detail}</p>
                <p className="mt-3 text-label-sm text-muted-foreground">Pedido del consumidor</p>
                <p className="whitespace-pre-line">{selected.request}</p>
              </div>
              <ComplaintResponse
                id={selected.id}
                status={selected.status}
                response={selected.response}
                respondedAt={selected.respondedAt ? formatLimaDate(selected.respondedAt) : null}
              />
            </Card>
          )}
        </div>
      </PanelContent>
    </>
  )
}
