/** Ruta /libro-de-reclamaciones. */

import type { Metadata } from "next"
import { ComplaintForm } from "./complaint-form"

export const metadata: Metadata = { title: "Libro de reclamaciones" }

export default function Page() {
  return <ComplaintForm />
}
