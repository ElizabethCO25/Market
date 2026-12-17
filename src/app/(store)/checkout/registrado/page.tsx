/** Ruta /checkout/registrado: confirmación del pedido registrado. */

import type { Metadata } from "next"
import { Suspense } from "react"
import { RegisteredPage } from "./registered-view"

export const metadata: Metadata = { title: "Pedido registrado" }

export default function Page() {
  return (
    <Suspense>
      <RegisteredPage />
    </Suspense>
  )
}
