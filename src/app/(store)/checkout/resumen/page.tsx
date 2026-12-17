/** Ruta /checkout/resumen (paso 2 de 2). */

import type { Metadata } from "next"
import { SummaryPage } from "./summary-view"

export const metadata: Metadata = { title: "Resumen del pedido" }

export default function Page() {
  return <SummaryPage />
}
