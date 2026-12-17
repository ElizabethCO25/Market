import type { Metadata } from "next"
import { ComingSoon } from "@/components/layout/coming-soon"

export const metadata: Metadata = { title: "Libro de reclamaciones" }

export default function Page() {
  return <ComingSoon title="Libro de reclamaciones" description="Registra un reclamo o queja con número de hoja, copia por correo y comprobante PDF." block={2} />
}
