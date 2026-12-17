import type { Metadata } from "next"
import { ComingSoon } from "@/components/layout/coming-soon"

export const metadata: Metadata = { title: "Iniciar sesión" }

export default function Page() {
  return <ComingSoon title="Iniciar sesión" description="Ingresa con tu correo o con Google, o crea tu cuenta." block={2} />
}
