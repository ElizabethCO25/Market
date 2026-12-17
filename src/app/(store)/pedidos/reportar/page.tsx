/** Ruta /pedidos/reportar?codigo=…. */

import type { Metadata } from "next"
import { Suspense } from "react"
import { ReportPage } from "./report-view"

export const metadata: Metadata = { title: "Reportar un problema" }

export default function Page() {
  return (
    <Suspense>
      <ReportPage />
    </Suspense>
  )
}
