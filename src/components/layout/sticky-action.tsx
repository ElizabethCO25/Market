import { cn } from "@/lib/utils"

/** Acción principal fija sobre la navegación inferior en móvil; en desktop fluye con el contenido. */
export function StickyAction({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 border-t border-border bg-background/95 px-4 py-3 backdrop-blur sm:px-6 lg:static lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none",
        className,
      )}
    >
      {children}
    </div>
  )
}
