"use client"

import { FlaskConical } from "lucide-react"
import { DEMO_EMAIL, DEMO_PASSWORD, DEMO_RECOVERY_CODE } from "@/features/gateway/demo"
import { useGateway } from "@/features/gateway/provider"

/** Solo en la vista previa sin servidor: explica cómo probar sin datos reales. */
export function DemoNotice({ recovery = false }: { recovery?: boolean }) {
  const gateway = useGateway()
  if (gateway.mode !== "demo") return null
  return (
    <div className="flex gap-3 rounded-lg border border-dashed border-outline bg-muted p-3 text-body-sm text-muted-foreground">
      <FlaskConical className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
      <p>
        Vista previa: los datos se guardan solo en este navegador. Cuenta de prueba{" "}
        <strong className="text-foreground">{DEMO_EMAIL}</strong> · <strong className="text-foreground">{DEMO_PASSWORD}</strong>
        {recovery && (
          <>
            {" "}· código de recuperación <strong className="text-foreground">{DEMO_RECOVERY_CODE}</strong>
          </>
        )}
        .
      </p>
    </div>
  )
}
