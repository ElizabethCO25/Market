/** Ruta /panel/ingresar: ingreso del personal. */

import type { Metadata } from "next"
import { Suspense } from "react"
import { PanelLogin } from "./panel-login"

export const metadata: Metadata = { title: "Ingreso del personal" }

export default function Page() {
  return (
    <main className="grid min-h-dvh place-items-center bg-background px-4 py-10">
      <Suspense>
        <PanelLogin />
      </Suspense>
    </main>
  )
}
