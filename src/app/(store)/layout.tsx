/** Layout de la tienda: cabeceras, menú lateral, navegación móvil, carrito y pie de página. */

import { CartSheet } from "@/components/cart/cart-sheet"
import { MobileCartBar } from "@/components/cart/mobile-cart-bar"
import { ProductDialog } from "@/components/catalog/product-dialog"
import { BottomNav } from "@/components/layout/bottom-nav"
import { DesktopHeader } from "@/components/layout/desktop-header"
import { MobileHeader } from "@/components/layout/mobile-header"
import { SideNav } from "@/components/layout/side-nav"
import { SiteFooter } from "@/components/layout/site-footer"
import { DistrictSheet } from "@/components/store/district-sheet"
import { StoreProvider } from "@/components/store/store-provider"
import { WelcomeDialog } from "@/components/store/welcome-dialog"
import { GatewayProvider } from "@/features/gateway/provider"
import { getCatalog } from "@/server/catalog"
import { getStoreSettings } from "@/server/settings"

export default async function StoreLayout({ children }: LayoutProps<"/">) {
  const [catalog, settings] = await Promise.all([getCatalog(), getStoreSettings()])
  return (
    <StoreProvider catalog={catalog} settings={settings}>
      <GatewayProvider>
      <a
        href="#contenido"
        className="sr-only z-50 rounded-full bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Saltar al contenido
      </a>
      <MobileHeader />
      <DesktopHeader />
      <div className="lg:flex">
        <SideNav />
        <div className="flex min-h-[calc(100dvh-72px)] min-w-0 flex-1 flex-col">
          <main id="contenido" className="flex-1">
            {children}
          </main>
          <div className="pb-16 lg:pb-0">
            <SiteFooter />
          </div>
        </div>
      </div>
      <BottomNav />
      <MobileCartBar />
      <CartSheet />
      <ProductDialog />
      <DistrictSheet />
      <WelcomeDialog />
      </GatewayProvider>
    </StoreProvider>
  )
}
