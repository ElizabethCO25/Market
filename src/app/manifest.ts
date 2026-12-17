/** Manifest de la PWA (nombre, colores e íconos). Ver decisión 0012. */

import type { MetadataRoute } from "next"

import { brand } from "@/config/brand"

export default function manifest(): MetadataRoute.Manifest {
  const base = process.env.NEXT_PUBLIC_BASE_PATH || ""
  return {
    name: brand.name,
    short_name: brand.name,
    description: brand.description,
    lang: "es-PE",
    start_url: `${base}/`,
    scope: `${base}/`,
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#0F3B24",
    icons: [
      { src: `${base}/brand/icon-192.png`, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: `${base}/brand/icon-512.png`, sizes: "512x512", type: "image/png", purpose: "any" },
      { src: `${base}/brand/icon-maskable-512.png`, sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  }
}
