/** Ruta /privacidad: política de privacidad sola (URL estable para Google OAuth y tiendas de apps). */

import type { Metadata } from "next"
import Link from "next/link"
import { LegalBody } from "@/components/legal/legal-body"
import { PageHeader } from "@/components/layout/page-header"
import { brand } from "@/config/brand"
import { PRIVACY_TITLE } from "@/data/legal/privacidad"
import { getLegalDocuments } from "@/server/catalog"

export const metadata: Metadata = {
  title: PRIVACY_TITLE,
  description: `Cómo ${brand.name} recopila, usa, comparte y protege tus datos personales (Ley N.° 29733).`,
}

export default async function PrivacyPage() {
  const doc = (await getLegalDocuments()).find((d) => d.slug === "privacidad")
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <PageHeader title={doc?.title ?? PRIVACY_TITLE} description={`${brand.name} · Perú`} />
      <article className="rounded-lg border border-border bg-card p-5 shadow-card">
        {doc ? <LegalBody body={doc.body} /> : <p>La política de privacidad no está disponible en este momento.</p>}
      </article>
      <Link href="/legal" className="text-body-md text-primary underline underline-offset-4">
        Ver términos de compra y política de cancelaciones
      </Link>
    </div>
  )
}
