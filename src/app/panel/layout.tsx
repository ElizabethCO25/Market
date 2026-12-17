/** Layout raíz del panel: metadatos `noindex`. */

import type { Metadata } from "next"

export const metadata: Metadata = {
  title: { default: "Panel", template: "%s · Panel" },
  robots: { index: false, follow: false },
}

export default function PanelRootLayout({ children }: LayoutProps<"/panel">) {
  return children
}
