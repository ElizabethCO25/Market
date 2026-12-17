import type { Metadata } from "next"
import { DeliveryPage } from "./delivery-form"

export const metadata: Metadata = { title: "Entrega" }

export default function Page() {
  return <DeliveryPage />
}
