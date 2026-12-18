/** Fondo de las pantallas de acceso: la foto editable desde el panel, con velo verde y desenfoque suave. */

import Image from "next/image"
import { DEFAULT_LOGIN_IMAGE } from "@/domain/settings"
import { assetPath } from "@/lib/asset"
import { cn } from "@/lib/utils"

/** URL final de la foto de acceso (la del panel o la de la marca). */
export function loginImageSrc(url: string | null | undefined): string {
  return assetPath(url || DEFAULT_LOGIN_IMAGE)
}

export function AuthBackdrop({ imageUrl, className, children }: { imageUrl: string | null | undefined; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("relative isolate flex min-h-dvh items-center justify-center overflow-hidden p-4 sm:p-6 lg:p-10", className)}>
      <Image src={loginImageSrc(imageUrl)} alt="" fill priority sizes="100vw" className="-z-20 object-cover" />
      <div className="absolute inset-0 -z-10 bg-verde-corporativo/45 backdrop-blur-[3px]" aria-hidden />
      {children}
    </div>
  )
}

/** Logo completo con lema (versión para fondos claros). */
export function FullLogo({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={assetPath("/brand/logo-completo.png")} alt="Market — Comer bien. Vivir mejor." width={640} height={618} className={cn("h-24 w-auto", className)} />
  )
}
