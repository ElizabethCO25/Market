import type { NextConfig } from "next"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""
const supabaseOrigin = supabaseUrl ? new URL(supabaseUrl).origin : ""
const isDev = process.env.NODE_ENV === "development"

/**
 * CSP sin nonce: el catálogo usa prerender parcial (PPR), incompatible con nonces por petición.
 * Se permite 'unsafe-inline' para los scripts de arranque de Next y GA4; el resto de orígenes
 * está cerrado. Ver docs/decisions/0010-csp-sin-nonce.md.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${supabaseOrigin} https://www.googletagmanager.com https://*.google-analytics.com`,
  "font-src 'self'",
  `connect-src 'self' ${supabaseOrigin} ${supabaseOrigin.replace(/^http/, "ws")} https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com`,
  "worker-src 'self'",
  "manifest-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  ...(supabaseUrl.startsWith("https://") ? ["upgrade-insecure-requests"] : []),
]
  .join("; ")
  .replace(/\s+/g, " ")

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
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
  images: staticExport
    ? { unoptimized: true }
    : {
        formats: ["image/avif", "image/webp"],
        // Fotos subidas desde el panel (Supabase Storage, bucket público "productos").
        remotePatterns: supabaseOrigin ? [new URL(`${supabaseOrigin}/storage/v1/object/public/productos/**`)] : [],
        dangerouslyAllowLocalIP: /^http:\/\/(127\.0\.0\.1|localhost)/.test(supabaseUrl),
      },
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
          return [
            { source: "/:path*", headers: securityHeaders },
            {
              source: "/sw.js",
              headers: [
                { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
                { key: "Service-Worker-Allowed", value: "/" },
              ],
            },
          ]
        },
      }),
}

export default nextConfig
