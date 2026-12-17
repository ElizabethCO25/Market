import type { Metadata } from "next"
import { SummaryPage } from "./summary-view"

export const metadata: Metadata = { title: "Resumen del pedido" }

export default function Page() {
  return <SummaryPage />
}
