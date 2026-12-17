"use client"

/** Formularios de configuración de reglas y de alta/baja de personal. */

import { UserPlus } from "lucide-react"
import { useState, useTransition } from "react"
import { toast } from "sonner"
import { centsToInput, inputClass, MiniField } from "@/components/panel/form-bits"
import { Button } from "@/components/ui/button"
import type { StoreSettings } from "@/domain/settings"
import { grantStaffAction, revokeStaffAction, saveSettingsAction } from "@/server/actions/admin-ops"

const WEEKDAYS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"]

export function SettingsForm({ settings }: { settings: StoreSettings }) {
  const [pending, start] = useTransition()
  const [f, setF] = useState({
    minOrder: centsToInput(settings.minOrderCents),
    freeShipping: centsToInput(settings.freeShippingThresholdCents),
    deliveryFee: centsToInput(settings.deliveryFeeCents),
    outOfZoneFee: centsToInput(settings.outOfZoneFeeCents),
    cutoffWeekday: settings.cutoffWeekday,
    cutoffHour: settings.cutoffHour,
    deliveryWindow: settings.deliveryWindow,
    supportHours: settings.supportHours,
  })
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((s) => ({ ...s, [k]: v }))
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        start(async () => {
          const r = await saveSettingsAction(f)
          if (!r.ok) return void toast.error(r.error)
          toast.success("Configuración guardada", { description: "La tienda ya usa los nuevos valores." })
        })
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <MiniField label="Pedido mínimo (S/)" id="s-min">
          <input id="s-min" className={inputClass} inputMode="decimal" value={f.minOrder} onChange={(e) => set("minOrder", e.target.value)} />
        </MiniField>
        <MiniField label="Umbral envío gratis (S/)" id="s-free">
          <input id="s-free" className={inputClass} inputMode="decimal" value={f.freeShipping} onChange={(e) => set("freeShipping", e.target.value)} />
        </MiniField>
        <MiniField label="Envío en zona (S/)" id="s-fee">
          <input id="s-fee" className={inputClass} inputMode="decimal" value={f.deliveryFee} onChange={(e) => set("deliveryFee", e.target.value)} />
        </MiniField>
        <MiniField label="Envío fuera de zona (S/)" id="s-out">
          <input id="s-out" className={inputClass} inputMode="decimal" value={f.outOfZoneFee} onChange={(e) => set("outOfZoneFee", e.target.value)} />
        </MiniField>
        <MiniField label="Día de cierre semanal (Lima)" id="s-cut-day">
          <select id="s-cut-day" className={inputClass} value={f.cutoffWeekday} onChange={(e) => set("cutoffWeekday", Number(e.target.value))}>
            {WEEKDAYS.map((d, i) => (
              <option key={d} value={i}>
                {d}
              </option>
            ))}
          </select>
        </MiniField>
        <MiniField label="Hora de cierre" id="s-cut-hour">
          <select id="s-cut-hour" className={inputClass} value={f.cutoffHour} onChange={(e) => set("cutoffHour", Number(e.target.value))}>
            {Array.from({ length: 24 }, (_, i) => i + 1).map((h) => (
              <option key={h} value={h}>
                {String(h).padStart(2, "0")}:00
              </option>
            ))}
          </select>
        </MiniField>
        <MiniField label="Ventana de entrega del domingo" id="s-window">
          <input id="s-window" className={inputClass} value={f.deliveryWindow} onChange={(e) => set("deliveryWindow", e.target.value)} />
        </MiniField>
        <MiniField label="Atención por WhatsApp" id="s-support">
          <input id="s-support" className={inputClass} maxLength={80} value={f.supportHours} onChange={(e) => set("supportHours", e.target.value)} />
        </MiniField>
      </div>
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Guardando…" : "Guardar configuración"}
      </Button>
    </form>
  )
}

export function AddStaffForm() {
  const [pending, start] = useTransition()
  const [email, setEmail] = useState("")
  const [role, setRole] = useState<"OPERADOR" | "ADMINISTRADORA">("OPERADOR")
  return (
    <form
      className="flex flex-col gap-3 rounded-xl bg-muted/50 p-4"
      onSubmit={(e) => {
        e.preventDefault()
        start(async () => {
          const r = await grantStaffAction({ email, role })
          if (!r.ok) return void toast.error(r.error)
          toast.success("Acceso otorgado")
          setEmail("")
        })
      }}
    >
      <p className="text-label-lg">Agregar personal</p>
      <p className="text-body-sm text-muted-foreground">La persona primero crea su cuenta en la tienda; luego le das acceso con su correo.</p>
      <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
        <MiniField label="Correo de la cuenta" id="st-email">
          <input id="st-email" type="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} />
        </MiniField>
        <MiniField label="Rol" id="st-role">
          <select id="st-role" className={inputClass} value={role} onChange={(e) => setRole(e.target.value as typeof role)}>
            <option value="OPERADOR">Operación</option>
            <option value="ADMINISTRADORA">Administración</option>
          </select>
        </MiniField>
      </div>
      <Button type="submit" variant="secondary" disabled={pending || !email}>
        <UserPlus className="size-5" aria-hidden /> Dar acceso
      </Button>
    </form>
  )
}

export function RevokeButton({ id, name }: { id: string; name: string }) {
  const [pending, start] = useTransition()
  return (
    <Button
      size="sm"
      variant="outline"
      disabled={pending}
      aria-label={`Desactivar acceso de ${name}`}
      onClick={() =>
        start(async () => {
          const r = await revokeStaffAction(id)
          if (!r.ok) return void toast.error(r.error)
          toast.success("Acceso retirado")
        })
      }
    >
      Desactivar
    </Button>
  )
}
