/** Ruta /pedidos/detalle?codigo=…. */

import type { Metadata } from "next"
import { Suspense } from "react"
import { OrderDetailPage } from "./order-detail-view"

export const metadata: Metadata = { title: "Detalle del pedido" }

export default function Page() {
  return (
    <Suspense>
      <OrderDetailPage />
    </Suspense>
  )
}
