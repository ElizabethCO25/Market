/** Panel → Producto (`nuevo` para crear): ficha completa. */

import { ArrowLeft } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { PanelPageSkeleton } from "@/components/panel/page-skeleton"
import { PanelContent, PanelHeader } from "@/components/panel/panel-header"
import { Button } from "@/components/ui/button"
import { getDb } from "@/server/db"
import { requireStaffPage } from "@/server/staff"
import { ProductForm } from "./product-form"

export const metadata: Metadata = { title: "Producto" }

export default function Page({ params }: PageProps<"/panel/productos/[id]">) {
  return (
    <Suspense fallback={<PanelPageSkeleton />}>
      <ProductEditor params={params} />
    </Suspense>
  )
}

async function ProductEditor({ params }: { params: Promise<{ id: string }> }) {
  await requireStaffPage()
  const { id } = await params
  const isNew = id === "nuevo"
  if (!isNew && !/^[0-9a-f-]{36}$/i.test(id)) notFound()
  const db = getDb()
  const [categories, product] = await Promise.all([
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    isNew ? null : db.product.findUnique({ where: { id } }),
  ])
  if (!isNew && !product) notFound()

  return (
    <>
      <PanelHeader
        title={isNew ? "Cargar nuevo producto" : product!.name}
        subtitle={
          <>
            <Link href="/panel/productos" className="hover:underline">
              Productos y precios
            </Link>{" "}
            / {isNew ? "Nuevo producto" : "Editar"}
          </>
        }
      >
        <Button asChild variant="outline">
          <Link href="/panel/productos">
            <ArrowLeft className="size-5" aria-hidden /> Volver al catálogo
          </Link>
        </Button>
      </PanelHeader>
      <PanelContent>
        <ProductForm
          categories={categories}
          product={
            product && {
              id: product.id,
              name: product.name,
              categoryId: product.categoryId,
              description: product.description,
              origin: product.origin ?? "",
              sellMode: product.sellMode,
              unitLabel: product.unitLabel,
              unitShort: product.unitShort,
              minGrams: product.minGrams,
              stepGrams: product.stepGrams,
              unitWeightGrams: product.unitWeightGrams,
              priceCents: product.priceCents,
              compareAtPriceCents: product.compareAtPriceCents,
              promoLabel: product.promoLabel ?? "",
              isAvailable: product.isAvailable,
              isRecommended: product.isRecommended,
              imageUrl: product.imageUrl ?? "",
            }
          }
        />
      </PanelContent>
    </>
  )
}
