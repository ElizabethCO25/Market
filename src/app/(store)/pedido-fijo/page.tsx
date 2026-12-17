/** Ruta /pedido-fijo. */

import type { Metadata } from "next"
import { StandingPage } from "./standing-view"

export const metadata: Metadata = { title: "Pedido fijo semanal" }

export default function Page() {
  return <StandingPage />
}
