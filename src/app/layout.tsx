/** Layout raíz: fuentes, metadatos, avisos (toasts), GA4 y registro del service worker (PWA). */

import type { Metadata, Viewport } from "next"
import { Cormorant_Garamond, Montserrat } from "next/font/google"
import { GoogleAnalytics } from "@/components/analytics/google-analytics"
import { RegisterServiceWorker } from "@/components/pwa/register-sw"
import { Toaster } from "@/components/ui/sonner"
import { brand } from "@/config/brand"
import "./globals.css"

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
})

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(brand.siteUrl),
  title: { default: `${brand.name} · Frutas y verduras de la semana`, template: `%s · ${brand.name}` },
  description: `${brand.tagline} ${brand.description}`,
  applicationName: brand.name,
  appleWebApp: { capable: true, title: brand.name, statusBarStyle: "default" },
}

export const viewport: Viewport = {
  themeColor: "#0F3B24",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-PE" className={`${montserrat.variable} ${cormorant.variable} h-full`}>
      <body className="min-h-full">
        {children}
        <Toaster position="top-center" richColors={false} />
        <GoogleAnalytics />
        <RegisterServiceWorker />
      </body>
    </html>
  )
}
