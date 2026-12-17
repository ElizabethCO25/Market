/** Panel → Pedidos (pantalla de inicio del panel). */

import type { Metadata } from "next"
import { Suspense } from "react"
import { PanelPageSkeleton } from "@/components/panel/page-skeleton"
import { OrdersBoard } from "./orders-board"

export const metadata: Metadata = { title: "Pedidos" }

export default function Page({ searchParams }: PageProps<"/panel/pedidos">) {
  return (
    <Suspense fallback={<PanelPageSkeleton />}>
      <OrdersBoard searchParams={searchParams} />
    </Suspense>
  )
}
