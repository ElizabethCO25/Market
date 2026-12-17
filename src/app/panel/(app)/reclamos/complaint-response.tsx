"use client"

/** Respuesta a una hoja del Libro de Reclamaciones (se envía por correo) y cambio de estado. */

import { useState, useTransition } from "react"
import { toast } from "sonner"
import { inputClass } from "@/components/panel/form-bits"
import { Button } from "@/components/ui/button"
import { respondComplaintAction, setComplaintStatusAction } from "@/server/actions/admin-ops"

export function ComplaintResponse({
  id,
  status,
  response,
  respondedAt,
}: {
  id: string
  status: "RECIBIDO" | "EN_ATENCION" | "RESPONDIDO" | "CERRADO"
  response: string | null
  respondedAt: string | null
}) {
  const [pending, start] = useTransition()
  const [text, setText] = useState("")
  if (response) {
    return (
      <div className="flex flex-col gap-3 border-t border-border pt-4">
        <p className="text-title-md">Respuesta del proveedor</p>
        <p className="whitespace-pre-line rounded-lg bg-verde-suave/20 p-3 text-body-md">{response}</p>
        <p className="text-body-sm text-muted-foreground">Enviada el {respondedAt}</p>
        {status === "RESPONDIDO" && (
          <Button
            variant="outline"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const r = await setComplaintStatusAction(id, "CERRADO")
                if (!r.ok) return void toast.error(r.error)
                toast.success("Hoja cerrada")
              })
            }
          >
            Cerrar hoja
          </Button>
        )}
      </div>
    )
  }
  return (
    <form
      className="flex flex-col gap-3 border-t border-border pt-4"
      onSubmit={(e) => {
        e.preventDefault()
        start(async () => {
          const r = await respondComplaintAction({ id, response: text })
          if (!r.ok) return void toast.error(r.error)
          toast.success("Respuesta enviada", { description: "Se envió copia al correo del consumidor." })
          setText("")
        })
      }}
    >
      <label htmlFor="complaint-response" className="text-title-md">
        Respuesta del proveedor
      </label>
      <textarea
        id="complaint-response"
        className={`${inputClass} h-32 py-2`}
        maxLength={4000}
        placeholder="Redacta la respuesta formal que se enviará al correo del consumidor…"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        {status === "RECIBIDO" ? (
          <Button
            type="button"
            variant="ghost"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const r = await setComplaintStatusAction(id, "EN_ATENCION")
                if (!r.ok) return void toast.error(r.error)
                toast.success("Marcado en atención")
              })
            }
          >
            Marcar en atención
          </Button>
        ) : (
          <span className="text-body-sm text-muted-foreground">Se enviará copia al correo y quedará registrada.</span>
        )}
        <Button type="submit" disabled={pending || text.trim().length < 20}>
          Enviar respuesta
        </Button>
      </div>
    </form>
  )
}
