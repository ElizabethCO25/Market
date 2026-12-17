import { StoreProvider } from "@/components/store/store-provider"
import { GatewayProvider } from "@/features/gateway/provider"
import { getCatalog } from "@/server/catalog"
import { getStoreSettings } from "@/server/settings"

/** Pantallas de acceso: sin navegación de tienda, centradas y con la marca a un lado. */
export default async function AuthLayout({ children }: LayoutProps<"/">) {
  const [catalog, settings] = await Promise.all([getCatalog(), getStoreSettings()])
  return (
    <StoreProvider catalog={catalog} settings={settings}>
      <GatewayProvider>
        <main id="contenido" className="min-h-dvh bg-background">
          {children}
        </main>
      </GatewayProvider>
    </StoreProvider>
  )
}
