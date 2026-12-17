import Script from "next/script"

/**
 * Google Analytics 4. Solo se carga si NEXT_PUBLIC_GA_ID está definido (producción).
 * Sin PII: IP anonimizada, sin señales de Google ni personalización de anuncios.
 * Las vistas de página en navegación cliente las registra la medición mejorada de GA4
 * (cambios de historial); los eventos de negocio salen de src/lib/analytics.ts.
 */
export function GoogleAnalytics() {
  const id = process.env.NEXT_PUBLIC_GA_ID
  if (!id || !/^G-[A-Z0-9]+$/.test(id)) return null
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${id}',{anonymize_ip:true,allow_google_signals:false,allow_ad_personalization_signals:false});`}
      </Script>
    </>
  )
}
