/** Mensaje de error o aviso de un formulario. */

import { CircleAlert, CircleCheck } from "lucide-react"
import { cn } from "@/lib/utils"

export function FormAlert({
  tone = "error",
  title,
  children,
  className,
}: {
  tone?: "error" | "success" | "info"
  title?: string
  children?: React.ReactNode
  className?: string
}) {
  const Icon = tone === "error" ? CircleAlert : CircleCheck
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex gap-3 rounded-lg p-4 text-body-md",
        tone === "error" && "bg-destructive/10 text-destructive",
        tone === "success" && "bg-accent text-accent-foreground",
        tone === "info" && "bg-secondary text-secondary-foreground",
        className,
      )}
    >
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden />
      <div className="flex flex-col gap-1">
        {title && <p className="text-title-md">{title}</p>}
        {children}
      </div>
    </div>
  )
}
