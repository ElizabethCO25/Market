"use client"

/** Botones del panel de pedidos fijos (pausar/reanudar y generar pedidos ahora). */

import { Sparkles } from "lucide-react"
import { useTransition } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { generateStandingOrdersAction, toggleStandingPauseAction } from "@/server/actions/admin-ops"

export function PauseButton({ id, paused }: { id: string; paused: boolean }) {
  const [pending, start] = useTransition()
  return (
    <Button
      variant="outline"
      size="lg"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const r = await toggleStandingPauseAction(id)
          if (!r.ok) return void toast.error(r.error)
          toast.success(paused ? "Pedido fijo reactivado" : "Pedido fijo pausado")
        })
      }
    >
      {paused ? "Reactivar pedido fijo" : "Pausar pedido fijo"}
    </Button>
  )
}

export function GenerateButton() {
  const [pending, start] = useTransition()
  return (
    <Button
      disabled={pending}
      onClick={() =>
        start(async () => {
          const r = await generateStandingOrdersAction()
          if (!r.ok) return void toast.error(r.error)
          toast.success(`Pedidos generados: ${r.data.created.length}`, {
            description: r.data.skipped.length ? `Omitidos: ${r.data.skipped.map((s) => `${s.customer} (${s.reason})`).join(", ")}` : undefined,
          })
        })
      }
    >
      <Sparkles className="size-5" aria-hidden />
      {pending ? "Generando…" : "Generar pedidos ahora"}
    </Button>
  )
}
