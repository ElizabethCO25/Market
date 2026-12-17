/** Ruta /perfil. */

import type { Metadata } from "next"
import { ProfilePage } from "./profile-view"

export const metadata: Metadata = { title: "Mi perfil" }

export default function Page() {
  return <ProfilePage />
}
