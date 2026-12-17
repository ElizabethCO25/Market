import type { Metadata } from "next"
import { ComingSoon } from "@/components/layout/coming-soon"

export const metadata: Metadata = { title: "Invitar amigos" }

export default function Page() {
  return <ComingSoon title="Invitar amigos" description="Comparte tu código y ganen saldo a favor para su compra semanal." block={2} />
}
