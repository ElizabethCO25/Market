# 0010 · Content Security Policy sin nonce

- **Fecha:** 17/12/2026
- **Contexto:** el alcance pide CSP. La guía de Next.js 16 indica que una CSP con nonce obliga a renderizar todo de forma dinámica y es incompatible con el prerender parcial (PPR / Cache Components) que usa la tienda para cargar rápido.
- **Opciones:** (1) CSP con nonce y todo dinámico; (2) CSP estática con `'unsafe-inline'` en scripts y orígenes acotados; (3) sin CSP.
- **Decisión:** opción 2, definida en `next.config.ts`: `default-src 'self'`; scripts propios, inline y Google Tag Manager; conexiones solo a la app, a Supabase (https y wss) y a Google Analytics; imágenes propias, `data:`, `blob:` y Supabase Storage; `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'` y `upgrade-insecure-requests` en producción. Se suman HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` y `Cross-Origin-Opener-Policy`.
- **Justificación:** mantiene la velocidad de la tienda (objetivo de rendimiento del alcance) y bloquea la carga de recursos de terceros no autorizados, el embebido en iframes y el envío de formularios a otros dominios. El riesgo de XSS se mitiga además porque React escapa todo el contenido y no se usa `dangerouslySetInnerHTML` con datos de usuarios.
- **Impacto:** al agregar un servicio externo (por ejemplo, un mapa) hay que sumarlo a la CSP. Revisar esta decisión cuando Next.js permita nonce con PPR.
