import Link from "next/link"
import { cn } from "@/lib/utils"

/** Construye una URL del panel conservando los filtros actuales. */
export function withParams(path: string, current: Record<string, string | undefined>, patch: Record<string, string | undefined>) {
  const params = new URLSearchParams()
  for (const [k, v] of Object.entries({ ...current, ...patch })) if (v) params.set(k, v)
  const qs = params.toString()
  return qs ? `${path}?${qs}` : path
}

export function FilterChip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={cn(
        "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-label-lg whitespace-nowrap transition-colors duration-state-change",
        active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-muted/60 text-foreground hover:bg-muted",
      )}
    >
      {children}
    </Link>
  )
}

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <section className={cn("rounded-xl border border-border bg-card shadow-card", className)}>{children}</section>
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
      <p className="text-title-md">{title}</p>
      {children && <div className="text-body-md text-muted-foreground">{children}</div>}
    </div>
  )
}

export const th = "px-3 py-3 text-left text-label-sm font-medium text-muted-foreground"
export const td = "px-3 py-3 align-middle text-body-md whitespace-nowrap"
