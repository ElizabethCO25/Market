/** Panel → Pedidos fijos: listado, pausa y generación semanal manual. */

import { Info, Pause, Repeat } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { Card, EmptyState, FilterChip, td, th, withParams } from "@/components/panel/filters"
import { PanelPageSkeleton } from "@/components/panel/page-skeleton"
import { PanelContent, PanelHeader } from "@/components/panel/panel-header"
import { SearchFilters } from "@/components/panel/search-filters"
import { Tag } from "@/components/panel/status-pill"
import { customerWhatsappUrl } from "@/config/brand"
import { buildOrderDraft, type PricingProduct } from "@/domain/checkout"
import { formatPEN } from "@/domain/money"
import { formatGrams } from "@/domain/quantity"
import { cutoffLabel, dbDateKey, formatLimaDate, limaDateKey, nextDeliveryDate } from "@/domain/schedule"
import type { Prisma } from "@/generated/prisma/client"
import { getDb } from "@/server/db"
import { loadStoreSettings } from "@/server/settings"
import { hasRole, requireStaffPage } from "@/server/staff"
import { GenerateButton, PauseButton } from "./standing-actions"

export const metadata: Metadata = { title: "Pedidos fijos" }

type SP = Record<string, string | string[] | undefined>
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

export default function Page({ searchParams }: PageProps<"/panel/pedidos-fijos">) {
  return (
    <Suspense fallback={<PanelPageSkeleton />}>
      <StandingBoard searchParams={searchParams} />
    </Suspense>
  )
}

async function StandingBoard({ searchParams }: { searchParams: Promise<SP> }) {
  const staff = await requireStaffPage()
  const sp = await searchParams
  const current = { vista: one(sp.vista), q: one(sp.q), distrito: one(sp.distrito), id: one(sp.id) }
  const settings = await loadStoreSettings()
  const next = nextDeliveryDate(new Date(), settings)
  const nextKey = limaDateKey(next)
  const db = getDb()
  const where: Prisma.StandingOrderWhereInput = {}
  if (current.distrito) where.districtSlug = current.distrito
  if (current.q) where.profile = { OR: [{ fullName: { contains: current.q, mode: "insensitive" } }, { email: { contains: current.q, mode: "insensitive" } }] }
  const [all, productRows] = await Promise.all([
    db.standingOrder.findMany({ where, include: { profile: true, items: { include: { product: true } } }, orderBy: { createdAt: "asc" } }),
    db.product.findMany({ where: { isActive: true } }),
  ])
  const products = new Map<string, PricingProduct>(productRows.map((p) => [p.id, p]))
  const rows = all.map((so, i) => {
    const draft = buildOrderDraft({
      items: so.items.map((it) => ({ productId: it.productId, mode: it.quantityMode === "KG" ? "kg" : "unit", value: it.quantity })),
      products,
      settings,
      districtSlug: so.districtSlug,
      now: new Date(),
    })
    const response =
      so.skipDate && dbDateKey(so.skipDate) === nextKey
        ? ("salta" as const)
        : so.confirmedFor && dbDateKey(so.confirmedFor) === nextKey
          ? ("confirmado" as const)
          : ("pendiente" as const)
    return {
      so,
      ref: `PF-${String(i + 1).padStart(2, "0")}`,
      estimate: draft.ok ? draft.draft.totals.totalCents : null,
      draftError: draft.ok ? null : draft.error.code,
      response,
    }
  })
  const counts = { activos: rows.filter((r) => !r.so.isPaused).length, pausados: rows.filter((r) => r.so.isPaused).length }
  const list = current.vista === "activos" ? rows.filter((r) => !r.so.isPaused) : current.vista === "pausados" ? rows.filter((r) => r.so.isPaused) : rows
  const selected = list.find((r) => r.so.id === current.id) ?? list[0]
  const message = (r: (typeof rows)[number]) =>
    `Hola ${r.so.profile.fullName?.split(" ")[0] ?? ""}, te compartimos tu lista de pedido fijo para este domingo ${formatLimaDate(next).slice(0, 5)}${
      r.estimate ? ` (${formatPEN(r.estimate)})` : ""
    }. Si no respondes antes del cierre (${cutoffLabel(settings)}), se confirma automáticamente.`
  const responseTag = { salta: <Tag>Salta esta semana</Tag>, confirmado: <Tag tone="green">Confirmado</Tag>, pendiente: <Tag tone="kraft">Pendiente de respuesta</Tag> }

  return (
    <>
      <PanelHeader title="Pedidos fijos" subtitle={`Confirmación para la entrega del domingo ${formatLimaDate(next)}`}>
        <FilterChip href={withParams("/panel/pedidos-fijos", current, { vista: undefined, id: undefined })} active={!current.vista}>
          Todos ({rows.length})
        </FilterChip>
        <FilterChip href={withParams("/panel/pedidos-fijos", current, { vista: "activos", id: undefined })} active={current.vista === "activos"}>
          Activos ({counts.activos})
        </FilterChip>
        <FilterChip href={withParams("/panel/pedidos-fijos", current, { vista: "pausados", id: undefined })} active={current.vista === "pausados"}>
          Pausados ({counts.pausados})
        </FilterChip>
      </PanelHeader>
      <PanelContent>
        <div className="flex flex-col gap-3 rounded-xl bg-kraft/50 p-4 md:flex-row md:items-center md:justify-between">
          <p className="flex gap-2 text-body-md">
            <Info className="size-5 shrink-0" aria-hidden />
            Si el cliente no responde antes del cierre, el pedido se confirma con la lista vigente, salvo que esté pausado o salte la semana. Los
            pedidos se generan solos el sábado a las 00:05.
          </p>
          {hasRole(staff, "ADMINISTRADORA") && <GenerateButton />}
        </div>
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
          <div className="flex min-w-0 flex-col gap-4">
            <Card className="p-4">
              <SearchFilters
                placeholder="Buscar por cliente…"
                count={`Mostrando ${list.length} de ${rows.length}`}
                selects={[{ name: "distrito", label: "Todos los distritos", options: settings.districts.map((d) => ({ value: d.slug, label: d.name })) }]}
              />
            </Card>
            <Card className="overflow-hidden">
              {list.length === 0 ? (
                <EmptyState title="Aún no hay pedidos fijos">Los clientes los crean desde “Pedido fijo” en la tienda.</EmptyState>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px]">
                    <thead className="border-b border-border bg-muted/40">
                      <tr>
                        <th className={th}>Código</th>
                        <th className={th}>Cliente</th>
                        <th className={th}>Distrito</th>
                        <th className={th}>Estimado</th>
                        <th className={th}>Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {list.map((r) => (
                        <tr key={r.so.id} className={r.so.id === selected?.so.id ? "bg-verde-suave/20" : "hover:bg-muted/40"}>
                          <td className={td}>
                            <Link href={withParams("/panel/pedidos-fijos", current, { id: r.so.id })} scroll={false} className="font-semibold text-primary hover:underline">
                              #{r.ref}
                            </Link>
                          </td>
                          <td className={td}>{r.so.profile.fullName ?? r.so.profile.email}</td>
                          <td className={`${td} text-muted-foreground`}>{settings.districts.find((d) => d.slug === r.so.districtSlug)?.name ?? r.so.districtSlug}</td>
                          <td className={`${td} font-semibold`}>{r.estimate ? formatPEN(r.estimate) : "—"}</td>
                          <td className={td}>
                            {r.so.isPaused ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-label-sm">
                                <Pause className="size-4" aria-hidden /> Pausado
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-verde-suave/50 px-3 py-1 text-label-sm text-verde-bosque">
                                <Repeat className="size-4" aria-hidden /> Activo
                              </span>
                            )}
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
                  <h2 className="text-headline-md">Pedido fijo #{selected.ref}</h2>
                  <p className="text-body-sm text-muted-foreground">
                    {selected.so.profile.fullName ?? selected.so.profile.email} · {selected.so.addressLine}
                  </p>
                </div>
                {selected.so.isPaused ? <Tag>Pausado</Tag> : <Tag tone="green">Activo</Tag>}
              </div>
              <div className="rounded-xl border border-border bg-muted/30 p-4 text-body-md">
                <div className="flex justify-between gap-3">
                  <span className="text-muted-foreground">Confirmación de la semana</span>
                  {responseTag[selected.response]}
                </div>
                <div className="mt-2 flex justify-between gap-3">
                  <span className="text-muted-foreground">Total estimado con envío</span>
                  <span className="font-semibold">{selected.estimate ? formatPEN(selected.estimate) : "No alcanza el mínimo"}</span>
                </div>
              </div>
              <ul className="divide-y divide-border text-body-md">
                {selected.so.items.map((it) => (
                  <li key={it.id} className="flex justify-between gap-3 py-2">
                    <span>
                      {it.quantityMode === "KG" ? formatGrams(it.quantity) : `${it.quantity} ${it.product.unitShort}`} {it.product.name}
                      {!it.product.isAvailable && <span className="ml-2 text-body-sm text-destructive">Agotado</span>}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="rounded-lg bg-muted/60 p-3 text-body-sm">
                <p className="mb-1 text-label-sm">Mensaje prellenado de WhatsApp</p>
                {message(selected)}
              </div>
              {selected.so.profile.phone ? (
                <a
                  href={customerWhatsappUrl(selected.so.profile.phone, message(selected))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-whatsapp px-6 text-label-lg text-white hover:bg-whatsapp/90"
                >
                  Abrir WhatsApp con el mensaje
                </a>
              ) : (
                <p className="text-body-sm text-destructive">El cliente no tiene celular registrado.</p>
              )}
              <PauseButton id={selected.so.id} paused={selected.so.isPaused} />
            </Card>
          )}
        </div>
      </PanelContent>
    </>
  )
}
