# 0007 · Modo demo sin base de datos

- **Fecha:** 17/12/2026
- **Contexto:** Elizabeth quiere ver la app funcionando con un enlace, y aún no hay proyecto de Supabase (decisión 0005). GitHub Pages solo sirve archivos estáticos y no ejecuta el servidor de Next.js.
- **Decisión:** si `DATABASE_URL` no está definida, la tienda lee el catálogo, la configuración y los textos legales desde `src/data/demo-data.ts` (los mismos datos del seed). Se publica una vista previa en Vercel sin base de datos.
- **Impacto:** el modo demo es de solo lectura y sirve para revisar la experiencia. En cuanto exista la base de datos, basta con definir `DATABASE_URL` y `DIRECT_URL` en Vercel. El registro de pedidos (bloque 2) exigirá base de datos.
- **Vista previa pública:** GitHub Pages (rama `gh-pages`, publicada a pedido de Elizabeth). Se genera con `npm run preview:static` (build con `STATIC_EXPORT=1` y `NEXT_PUBLIC_BASE_PATH=/Market`, luego `scripts/export-static.mjs`). No se usó `output: "export"` porque Next 16 aún no lo soporta con Cache Components. Vercel queda pendiente: requiere instalar la integración de GitHub en la cuenta de Vercel.
