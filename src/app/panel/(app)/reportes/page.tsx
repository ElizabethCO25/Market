/** Panel → Reportes (solo administración): indicadores de la entrega y productos más vendidos. */

import { Download } from "lucide-react"
import type { Metadata } from "next"
import { Suspense } from "react"
import { Card, td, th } from "@/components/panel/filters"
import { PanelPageSkeleton } from "@/components/panel/page-skeleton"
import { PanelContent, PanelHeader } from "@/components/panel/panel-header"
import { SearchFilters } from "@/components/panel/search-filters"
import { Button } from "@/components/ui/button"
import { formatPEN } from "@/domain/money"
import { formatGrams } from "@/domain/quantity"
import { dbDateFromKey, dbDateKey, formatLimaDate, fromDbDate } from "@/domain/schedule"
import { deliveryDates } from "@/server/admin/orders"
import { getDb } from "@/server/db"
import { requireStaffPage } from "@/server/staff"

export const metadata: Metadata = { title: "Reportes" }

type SP = Record<string, string | string[] | undefined>
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

export default function Page({ searchParams }: PageProps<"/panel/reportes">) {
  return (
    <Suspense fallback={<PanelPageSkeleton />}>
      <Reports searchParams={searchParams} />
    </Suspense>
  )
}

function Kpi({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card className="flex flex-col gap-1 p-4">
      <p className="text-label-sm text-muted-foreground">{label}</p>
      <p className="text-headline-lg">{value}</p>
      {hint && <p className="text-body-sm text-muted-foreground">{hint}</p>}
    </Card>
  )
}

async function Reports({ searchParams }: { searchParams: Promise<SP> }) {
  await requireStaffPage("ADMINISTRADORA")
  const sp = await searchParams
  const { keys, current: fecha } = await deliveryDates(one(sp.fecha))
  const db = getDb()
  const date = dbDateFromKey(fecha)
  const [orders, weekly] = await Promise.all([
    db.order.findMany({ where: { deliveryDate: date }, include: { lines: true, payments: true } }),
    db.order.groupBy({
      by: ["deliveryDate"],
      where: { status: { not: "CANCELADO" } },
      _count: { _all: true },
      _sum: { totalCents: true },
      orderBy: { deliveryDate: "desc" },
      take: 8,
    }),
  ])
  const valid = orders.filter((o) => o.status !== "CANCELADO")
  const sales = valid.reduce((a, o) => a + (o.finalTotalCents ?? o.totalCents), 0)
  const advances = orders.flatMap((o) => o.payments).filter((p) => p.kind === "ADELANTO").reduce((a, p) => a + p.amountCents, 0)
  const collected = orders.flatMap((o) => o.payments).reduce((a, p) => a + (p.kind === "DEVOLUCION" ? -p.amountCents : p.amountCents), 0)
  const products = new Map<string, { name: string; grams: number; units: number; cents: number }>()
  for (const o of valid)
    for (const l of o.lines) {
      const p = products.get(l.productId) ?? { name: l.productName, grams: 0, units: 0, cents: 0 }
      if (l.quantityMode === "KG") p.grams += l.quantity
      else p.units += l.quantity
      p.cents += l.subtotalCents
      products.set(l.productId, p)
    }
  const top = Array.from(products.values()).sort((a, b) => b.cents - a.cents).slice(0, 10)
  const districts = new Map<string, { count: number; cents: number }>()
  for (const o of valid) {
    const d = districts.get(o.districtName) ?? { count: 0, cents: 0 }
    d.count += 1
    d.cents += o.totalCents
    districts.set(o.districtName, d)
  }
  const label = (k: string) => formatLimaDate(fromDbDate(dbDateFromKey(k)))

  return (
    <>
      <PanelHeader title="Reportes" subtitle={`Entrega del ${label(fecha)}`}>
        <Button asChild variant="outline">
          <a href={`/panel/exportar?fecha=${fecha}`} download>
            <Download className="size-5" aria-hidden /> Exportar pedidos (CSV)
          </a>
        </Button>
      </PanelHeader>
      <PanelContent>
        <Card className="p-4">
          <SearchFilters search={false} placeholder="Buscar…" selects={[{ name: "fecha", label: "Próxima entrega", options: keys.map((k) => ({ value: k, label: `Entrega ${label(k)}` })) }]} />
        </Card>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Kpi label="Pedidos" value={String(valid.length)} hint={`${orders.length - valid.length} cancelados`} />
          <Kpi label="Ventas estimadas" value={formatPEN(sales)} hint={`Ticket promedio ${formatPEN(valid.length ? Math.round(sales / valid.length) : 0)}`} />
          <Kpi label="Adelantos confirmados" value={formatPEN(advances)} hint={`${valid.filter((o) => o.status !== "RECIBIDO").length} de ${valid.length} pedidos`} />
          <Kpi label="Cobrado neto" value={formatPEN(collected)} hint="Adelantos + saldos − devoluciones" />
        </div>
        <div className="grid items-start gap-5 xl:grid-cols-2">
          <Card className="overflow-hidden">
            <h2 className="px-4 pt-4 text-title-md">Productos más vendidos</h2>
            <table className="mt-2 w-full">
              <thead className="border-y border-border bg-muted/40">
                <tr>
                  <th className={th}>Producto</th>
                  <th className={th}>Cantidad</th>
                  <th className={th}>Venta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {top.map((p) => (
                  <tr key={p.name}>
                    <td className={td}>{p.name}</td>
                    <td className={td}>
                      {p.grams ? formatGrams(p.grams) : ""}
                      {p.grams && p.units ? " + " : ""}
                      {p.units ? `${p.units} ud` : ""}
                    </td>
                    <td className={`${td} font-semibold`}>{formatPEN(p.cents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <div className="flex flex-col gap-5">
            <Card className="overflow-hidden">
              <h2 className="px-4 pt-4 text-title-md">Por distrito</h2>
              <table className="mt-2 w-full">
                <thead className="border-y border-border bg-muted/40">
                  <tr>
                    <th className={th}>Distrito</th>
                    <th className={th}>Pedidos</th>
                    <th className={th}>Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {Array.from(districts.entries()).map(([name, d]) => (
                    <tr key={name}>
                      <td className={td}>{name}</td>
                      <td className={td}>{d.count}</td>
                      <td className={`${td} font-semibold`}>{formatPEN(d.cents)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
            <Card className="overflow-hidden">
              <h2 className="px-4 pt-4 text-title-md">Últimas 8 entregas</h2>
              <table className="mt-2 w-full">
                <thead className="border-y border-border bg-muted/40">
                  <tr>
                    <th className={th}>Entrega</th>
                    <th className={th}>Pedidos</th>
                    <th className={th}>Total estimado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {weekly.map((w) => (
                    <tr key={w.deliveryDate.toISOString()}>
                      <td className={td}>{label(dbDateKey(w.deliveryDate))}</td>
                      <td className={td}>{w._count._all}</td>
                      <td className={`${td} font-semibold`}>{formatPEN(w._sum.totalCents ?? 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>
        </div>
      </PanelContent>
    </>
  )
}
