import type { Metadata } from "next"
import { ComingSoon } from "@/components/layout/coming-soon"

export const metadata: Metadata = { title: "Pedido fijo semanal" }

export default function Page() {
  return <ComingSoon title="Pedido fijo semanal" description="Activa, pausa o edita la canasta que recibes cada domingo." block={2} />
}
