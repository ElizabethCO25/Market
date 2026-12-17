/** Etiquetas visibles de los tipos y soluciones de incidencias ("Reportar un problema"). */

import { Leaf, Package, Scale, Truck, type LucideIcon } from "lucide-react"
import type { IncidentResolution, IncidentType } from "@/features/types"

export const INCIDENT_TYPES: { value: IncidentType; label: string; hint: string; icon: LucideIcon }[] = [
  { value: "PRODUCTO_FALTANTE", label: "Un producto no llegó", hint: "Faltó un ítem o vino incompleto", icon: Package },
  { value: "PRODUCTO_DANADO", label: "Llegó dañado o en mal estado", hint: "Golpeado, aplastado o no estaba fresco", icon: Leaf },
  { value: "DIFERENCIA_PESO", label: "Diferencia de peso o cobro", hint: "El peso real o el saldo no coincide", icon: Scale },
  { value: "PROBLEMA_ENTREGA", label: "Problema con la entrega", hint: "Demora, dirección o trato del reparto", icon: Truck },
]

export const INCIDENT_TYPE_LABEL = Object.fromEntries(INCIDENT_TYPES.map((t) => [t.value, t.label])) as Record<IncidentType, string>

export const RESOLUTIONS: { value: IncidentResolution; label: string; badge?: string }[] = [
  { value: "CREDITO", label: "Crédito en mi próximo pedido", badge: "Más rápido" },
  { value: "REEMBOLSO", label: "Reembolso a mi Yape / Plin" },
  { value: "REPOSICION", label: "Reposición en el siguiente reparto" },
]

export const RESOLUTION_LABEL = Object.fromEntries(RESOLUTIONS.map((r) => [r.value, r.label])) as Record<IncidentResolution, string>
