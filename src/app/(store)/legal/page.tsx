/** Ruta /legal: términos, privacidad y cancelaciones (textos editables en la base). */

import { BookOpenText, ChevronRight } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { PageHeader } from "@/components/layout/page-header"
import { brand } from "@/config/brand"
import { getLegalDocuments } from "@/server/catalog"

export const metadata: Metadata = { title: "Información legal" }

const ORDER = ["terminos", "privacidad", "cancelaciones"]

export default async function LegalPage() {
  const docs = (await getLegalDocuments()).sort((a, b) => ORDER.indexOf(a.slug) - ORDER.indexOf(b.slug))
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <PageHeader title="Información legal" description={`${brand.name} · Perú`} />
      <nav aria-label="Secciones" className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 sm:-mx-6 sm:px-6">
        {docs.map((d) => (
          <a key={d.slug} href={`#${d.slug}`} className="min-h-11 shrink-0 content-center rounded-full border border-border bg-card px-4 text-label-lg hover:bg-muted">
            {d.title.replace("Política de ", "").replace(/^./, (c) => c.toUpperCase())}
          </a>
        ))}
      </nav>
      {docs.map((d) => (
        <section key={d.slug} id={d.slug} className="scroll-mt-24 rounded-lg border border-border bg-card p-5 shadow-card">
          <h2 className="mb-3 text-headline-md">{d.title}</h2>
          <div className="flex flex-col gap-3 text-body-md text-foreground/90">
            {d.body.split("\n\n").map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </section>
      ))}
      <Link
        href="/libro-de-reclamaciones"
        className="flex min-h-16 items-center justify-between gap-3 rounded-lg border border-border bg-card p-4 shadow-card hover:bg-muted"
      >
        <span className="flex items-center gap-3">
          <BookOpenText className="size-6 text-primary" aria-hidden />
          <span className="flex flex-col">
            <span className="text-title-md">Libro de reclamaciones</span>
            <span className="text-body-sm text-muted-foreground">Código de Protección al Consumidor · Ley 29571</span>
          </span>
        </span>
        <ChevronRight className="size-5 text-muted-foreground" aria-hidden />
      </Link>
    </div>
  )
}
