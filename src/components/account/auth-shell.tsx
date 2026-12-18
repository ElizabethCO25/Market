"use client"

/**
 * Plantilla de acceso (ingresar, crear cuenta, recuperar): la foto de fondo editable ocupa toda la pantalla y,
 * encima, una tarjeta clara con el logo y el formulario. En desktop la tarjeta suma una columna con la misma
 * foto y etiquetas translúcidas con los beneficios del servicio.
 */

import { ArrowLeft, type LucideIcon } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useStore } from "@/components/store/store-provider"
import { AuthBackdrop, FullLogo, loginImageSrc } from "./auth-backdrop"
import { DemoNotice } from "./demo-notice"

export interface AuthHighlights {
  /** Etiqueta superior con icono. */
  badge: { icon: LucideIcon; text: string }
  /** Tarjeta destacada a la derecha (opcional). */
  card?: { title: string; body: string }
  /** Píldora inferior. */
  pill: string
}

export function AuthShell({
  title,
  intro,
  highlights,
  children,
  footer,
}: {
  title: string
  /** Texto breve bajo el título (opcional). */
  intro?: string
  highlights?: AuthHighlights
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  const { settings } = useStore()
  const image = settings.loginImageUrl
  return (
    <AuthBackdrop imageUrl={image}>
      <Link
        href="/"
        className="absolute top-4 left-4 z-10 inline-flex min-h-11 items-center gap-2 rounded-full bg-white/85 px-4 text-label-lg text-verde-corporativo shadow-sm backdrop-blur-md hover:bg-white sm:top-6 sm:left-6"
      >
        <ArrowLeft className="size-5" aria-hidden /> Volver a la tienda
      </Link>

      <div className="mt-14 grid w-full max-w-md grid-cols-1 items-stretch gap-3 rounded-3xl border border-white/60 bg-white/95 p-3 shadow-2xl backdrop-blur-xl sm:mt-0 md:max-w-5xl md:grid-cols-12">
        <section className="flex min-w-0 flex-col justify-center gap-5 px-4 py-6 sm:px-7 sm:py-8 md:col-span-5 [&_[data-slot=input]]:rounded-full [&_[data-slot=input]]:bg-surface-low">
          <div className="flex flex-col items-center gap-2 text-center">
            <Link href="/" aria-label="Ir a la tienda" className="rounded-xl focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none">
              <FullLogo />
            </Link>
            <h1 className="font-display text-[28px] leading-[34px] font-semibold text-primary">{title}</h1>
            {intro && <p className="max-w-sm text-body-sm text-muted-foreground">{intro}</p>}
          </div>
          <DemoNotice />
          {children}
          {footer && <div className="text-center text-body-sm">{footer}</div>}
        </section>

        <section className="relative hidden min-h-[540px] overflow-hidden rounded-2xl md:col-span-7 md:block">
          <Image src={loginImageSrc(image)} alt="Frutas y verduras frescas seleccionadas por Market" fill sizes="(min-width: 1024px) 580px, 55vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-verde-corporativo/60 via-transparent to-verde-corporativo/20" aria-hidden />
          {highlights && (
            <div className="relative z-10 flex h-full flex-col justify-between gap-4 p-6">
              <div className="flex items-center gap-2.5 self-start rounded-2xl border border-white/25 bg-verde-corporativo/75 px-4 py-2.5 text-body-sm text-white backdrop-blur-md">
                <highlights.badge.icon className="size-[18px] text-verde-marca" aria-hidden />
                {highlights.badge.text}
              </div>
              {highlights.card ? (
                <div className="max-w-[240px] self-end rounded-2xl border border-white/25 bg-verde-corporativo/75 px-4 py-3 text-white backdrop-blur-md">
                  <p className="text-label-lg">{highlights.card.title}</p>
                  <p className="text-body-sm text-white/95">{highlights.card.body}</p>
                </div>
              ) : (
                <span />
              )}
              <span className="self-center rounded-full bg-white/90 px-5 py-2 text-label-sm text-primary shadow-sm backdrop-blur-md">{highlights.pill}</span>
            </div>
          )}
        </section>
      </div>
    </AuthBackdrop>
  )
}
