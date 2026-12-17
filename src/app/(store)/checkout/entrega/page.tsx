import type { Metadata } from "next"
import { ComingSoon } from "@/components/layout/coming-soon"

export const metadata: Metadata = { title: "Entrega" }

export default function Page() {
  return <ComingSoon title="Entrega" description="Elige distrito, dirección y referencia, revisa el resumen y registra tu pedido para continuar por WhatsApp." block={2} />
}
