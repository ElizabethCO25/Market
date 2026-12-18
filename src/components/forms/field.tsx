import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

/** Campo de formulario accesible: etiqueta, ayuda y error enlazados al control por id. */
export function Field({
  id,
  label,
  hint,
  error,
  action,
  srOnlyLabel = false,
  className,
  children,
}: {
  id: string
  label: React.ReactNode
  hint?: React.ReactNode
  error?: string
  action?: React.ReactNode
  /** Oculta la etiqueta a la vista (la lee el lector de pantalla); el control debe tener un placeholder equivalente. */
  srOnlyLabel?: boolean
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {srOnlyLabel ? (
        <Label htmlFor={id} className="sr-only">
          {label}
        </Label>
      ) : (
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor={id} className="text-label-lg">
            {label}
          </Label>
          {action}
        </div>
      )}
      {children}
      {srOnlyLabel && action ? <div className="-mt-1 flex justify-end px-2">{action}</div> : null}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-body-sm text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-body-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

/** Props aria para el control dentro de <Field>. */
export function describedBy(id: string, error?: string, hint?: boolean) {
  return {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined,
  } as const
}
