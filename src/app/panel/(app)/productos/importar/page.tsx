/** Panel → Carga masiva de precios. */

import { ArrowLeft } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { Card, td, th } from "@/components/panel/filters"
import { PanelPageSkeleton } from "@/components/panel/page-skeleton"
import { PanelContent, PanelHeader } from "@/components/panel/panel-header"
import { Tag } from "@/components/panel/status-pill"
import { Button } from "@/components/ui/button"
import { formatLimaDateTime } from "@/domain/schedule"
import { getDb } from "@/server/db"
import { requireStaffPage } from "@/server/staff"
import { ImportWizard, RevertButton } from "./import-wizard"

export const metadata: Metadata = { title: "Carga masiva de precios" }

const STATUS = {
  VALIDADA: { label: "Validada", tone: "kraft" },
  APLICADA: { label: "Aplicada", tone: "green" },
  REVERTIDA: { label: "Revertida", tone: "muted" },
  RECHAZADA: { label: "Rechazada", tone: "red" },
} as const

export default function Page() {
  return (
    <>
      <PanelHeader title="Carga masiva de precios" subtitle="Importación diaria con validación previa y reversión">
        <Button asChild variant="outline">
          <Link href="/panel/productos">
            <ArrowLeft className="size-5" aria-hidden /> Volver al catálogo
          </Link>
        </Button>
      </PanelHeader>
      <Suspense fallback={<PanelPageSkeleton />}>
        <ImportContent />
      </Suspense>
    </>
  )
}

async function ImportContent() {
  await requireStaffPage()
  const db = getDb()
  const [products, imports] = await Promise.all([
    db.product.findMany({ where: { isActive: true }, select: { slug: true, priceCents: true, compareAtPriceCents: true, isAvailable: true }, orderBy: { slug: "asc" } }),
    db.priceImport.findMany({ orderBy: { createdAt: "desc" }, take: 15 }),
  ])
  const template = [
    "slug;precio;precio_regular;disponible",
    ...products.map(
      (p) =>
        `${p.slug};${(p.priceCents / 100).toFixed(2).replace(".", ",")};${p.compareAtPriceCents ? (p.compareAtPriceCents / 100).toFixed(2).replace(".", ",") : ""};${p.isAvailable ? "si" : "no"}`,
    ),
  ].join("\n")
  return (
    <PanelContent>
      <ImportWizard template={template} />
      <Card className="overflow-hidden">
        <h2 className="px-4 pt-4 text-title-md">Historial de importaciones</h2>
        {imports.length === 0 ? (
          <p className="p-4 text-body-md text-muted-foreground">Aún no hay importaciones.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="mt-2 w-full min-w-[640px]">
              <thead className="border-y border-border bg-muted/40">
                <tr>
                  <th className={th}>Fecha</th>
                  <th className={th}>Archivo</th>
                  <th className={th}>Filas</th>
                  <th className={th}>Estado</th>
                  <th className={th}>Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {imports.map((i) => (
                  <tr key={i.id}>
                    <td className={td}>{formatLimaDateTime(i.createdAt)}</td>
                    <td className={td}>{i.fileName}</td>
                    <td className={td}>{i.rowCount}</td>
                    <td className={td}>
                      <Tag tone={STATUS[i.status].tone}>{STATUS[i.status].label}</Tag>
                    </td>
                    <td className={td}>{i.status === "APLICADA" ? <RevertButton importId={i.id} /> : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </PanelContent>
  )
}
