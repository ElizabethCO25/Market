/** Ruta /panel: redirige a /panel/pedidos. */

import { redirect } from "next/navigation"

export default function PanelIndex() {
  redirect("/panel/pedidos")
}
