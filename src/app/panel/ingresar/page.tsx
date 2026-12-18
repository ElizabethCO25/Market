/** Ruta /panel/ingresar: ingreso del personal sobre la foto de acceso (editable en Configuración). */

import type { Metadata } from "next"
import { Suspense } from "react"
import { AuthBackdrop } from "@/components/account/auth-backdrop"
import { getStoreSettings } from "@/server/settings"
import { PanelLogin } from "./panel-login"

export const metadata: Metadata = { title: "Ingreso del personal" }

export default function Page() {
  return (
    <main>
      <Suspense fallback={<AuthBackdrop imageUrl={null}>{null}</AuthBackdrop>}>
        <PanelLoginScreen />
      </Suspense>
    </main>
  )
}

async function PanelLoginScreen() {
  const settings = await getStoreSettings()
  return (
    <AuthBackdrop imageUrl={settings.loginImageUrl}>
      <PanelLogin />
    </AuthBackdrop>
  )
}
