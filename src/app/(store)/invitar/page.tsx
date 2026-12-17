/** Ruta /invitar. */

import type { Metadata } from "next"
import { InvitePage } from "./invite-view"

export const metadata: Metadata = { title: "Invitar amigos" }

export default function Page() {
  return <InvitePage />
}
