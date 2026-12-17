"use client"

/** Navegación inferior móvil de la tienda. */

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { MAIN_NAV } from "./nav-items"

export function BottomNav() {
  const pathname = usePathname()
  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <ul className="grid grid-cols-4">
        {MAIN_NAV.map((item) => {
          const Icon = item.icon
          const active = pathname === item.href
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-16 flex-col items-center justify-center gap-1 text-label-sm",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                <span className={cn("flex h-7 w-14 items-center justify-center rounded-full", active && "bg-accent")}>
                  <Icon className="size-5" aria-hidden />
                </span>
                {item.shortLabel ?? item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
