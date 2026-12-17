import type { Metadata } from "next"
import { ComingSoon } from "@/components/layout/coming-soon"

export const metadata: Metadata = { title: "Mi perfil" }

export default function Page() {
  return <ComingSoon title="Mi perfil" description="Tus datos, direcciones de entrega y solicitud de eliminación de datos." block={2} />
}
