import type { NextConfig } from "next"

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
]

/**
 * STATIC_EXPORT=1 genera una vista previa estática (GitHub Pages) en modo demo, sin servidor.
 * Ver docs/decisions/0007-modo-demo-sin-base-de-datos.md.
 */
const staticExport = process.env.STATIC_EXPORT === "1"
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ""

const nextConfig: NextConfig = {
  ...(staticExport ? { basePath } : {}),
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: staticExport ? { unoptimized: true } : { formats: ["image/avif", "image/webp"] },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  ...(staticExport
    ? {}
    : {
        async headers() {
          return [{ source: "/:path*", headers: securityHeaders }]
        },
      }),
}

export default nextConfig
