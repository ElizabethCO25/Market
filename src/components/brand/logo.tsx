/** Logo e isotipo de la marca. */

import Image from "next/image"
import Link from "next/link"
import { brand } from "@/config/brand"
import { assetPath } from "@/lib/asset"
import { cn } from "@/lib/utils"

export function Isotipo({ className, size = 32 }: { className?: string; size?: number }) {
  return (
    <Image
      src={assetPath("/brand/isotipo.png")}
      alt=""
      width={size}
      height={size}
      className={cn("shrink-0", className)}
      priority
    />
  )
}

/** Isotipo + logotipo. El nombre sale de la configuración de marca. */
export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex min-h-11 items-center gap-2 rounded-md focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none",
        className,
      )}
      aria-label={`${brand.name}, ir al inicio`}
    >
      <Isotipo size={30} />
      <span className="font-display text-[28px] leading-none font-semibold tracking-tight text-primary">
        {brand.name}
      </span>
    </Link>
  )
}
