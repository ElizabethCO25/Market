# 0012 · Fotos en Supabase Storage y PWA con service worker propio

- **Fecha:** 17/12/2026
- **Contexto:** el panel debe permitir subir fotos de productos, y el alcance pide una PWA instalable.
- **Opciones (fotos):** Vercel Blob, Cloudinary o Supabase Storage. **Opciones (PWA):** librería (`next-pwa`/Serwist) o un service worker propio y pequeño.
- **Decisión:**
  - Bucket público `productos` en Supabase Storage (2 MB, JPEG/PNG/WebP). La subida se hace solo desde el servidor con la clave `service_role`, nunca desde el navegador; no hay políticas de escritura públicas.
  - PWA con `src/app/manifest.ts`, íconos 192/512/maskable y `public/sw.js` propio: caché primero para archivos estáticos e imágenes, red primero para páginas con respaldo `/offline`. Nunca se guardan en caché el panel, la API, el ingreso ni las páginas con datos personales (perfil, pedidos, checkout).
- **Justificación:** Storage ya está incluido en el plan de Supabase y sirve con CDN; un service worker de ~70 líneas es fácil de auditar y evita una dependencia más que aún no soporta bien Next 16.
- **Impacto:** `SUPABASE_SERVICE_ROLE_KEY` pasa a ser necesaria en Vercel (solo servidor). Al cambiar la estrategia de caché, subir `VERSION` en `public/sw.js` para limpiar cachés antiguas. El service worker solo se registra en producción.
