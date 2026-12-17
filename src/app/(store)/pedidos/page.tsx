import type { Metadata } from "next"
import { ComingSoon } from "@/components/layout/coming-soon"

export const metadata: Metadata = { title: "Mis pedidos" }

export default function Page() {
  return <ComingSoon title="Mis pedidos" description="Seguimiento con línea de tiempo, historial y pedir lo mismo." block={2} />
}
