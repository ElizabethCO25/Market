/** Ruta /pedidos. */

import type { Metadata } from "next"
import { OrdersPage } from "./orders-view"

export const metadata: Metadata = { title: "Mis pedidos" }

export default function Page() {
  return <OrdersPage />
}
