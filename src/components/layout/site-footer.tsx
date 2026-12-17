/** Pie de página: información legal, contacto y Libro de Reclamaciones. */

import { BookOpenText, Mail, MessageCircle, Phone } from "lucide-react"
import Link from "next/link"
import { Isotipo } from "@/components/brand/logo"
import { brand, formatPhone, whatsappUrl } from "@/config/brand"

export function SiteFooter() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="grid gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-md bg-white">
              <Isotipo size={26} />
            </span>
            <span className="font-display text-[28px] leading-none font-semibold">{brand.name}</span>
          </div>
          <p className="max-w-xs text-body-md text-white/80">
            {brand.tagline} {brand.description}
          </p>
        </div>
        <nav aria-label="Información" className="flex flex-col gap-3">
          <h2 className="text-title-md">Información</h2>
          <Link className="text-body-md text-white/80 hover:text-white" href="/legal#terminos">Términos y condiciones</Link>
          <Link className="text-body-md text-white/80 hover:text-white" href="/legal#privacidad">Política de privacidad</Link>
          <Link className="text-body-md text-white/80 hover:text-white" href="/legal#cancelaciones">Política de cancelaciones</Link>
        </nav>
        <div className="flex flex-col gap-3">
          <h2 className="text-title-md">Contáctanos</h2>
          <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-label-lg text-verde-marca hover:underline">
            <MessageCircle className="size-5" aria-hidden /> Chatea por WhatsApp
          </a>
          <a href={`mailto:${brand.email}`} className="inline-flex items-center gap-2 text-body-md text-white/80 hover:text-white">
            <Mail className="size-4" aria-hidden /> {brand.email}
          </a>
          <span className="inline-flex items-center gap-2 text-body-md text-white/80">
            <Phone className="size-4" aria-hidden /> {formatPhone(brand.whatsappNumber)}
          </span>
        </div>
        <div className="flex flex-col gap-3">
          <h2 className="text-title-md">Atención al consumidor</h2>
          <Link
            href="/libro-de-reclamaciones"
            className="inline-flex w-fit flex-col items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-5 py-4 text-center text-label-lg hover:bg-white/15"
          >
            Libro de Reclamaciones
            <BookOpenText className="size-8" aria-hidden />
          </Link>
        </div>
      </div>
      <div className="border-t border-white/15 px-4 py-4 sm:px-6 text-body-sm text-white/60 lg:px-8">
        © {brand.name}. Lima, Perú.
      </div>
    </footer>
  )
}
