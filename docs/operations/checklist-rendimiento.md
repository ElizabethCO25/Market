# Checklist de rendimiento

Objetivo del alcance: la tienda debe sentirse inmediata en un celular de gama media con 4G.
Metas: LCP < 2,5 s, INP < 200 ms, CLS < 0,1 (p75 móvil).

## Implementado
- ✓ Cache Components + prerender parcial: el catálogo se sirve como HTML estático y se revalida por etiqueta (`catalog`, `settings`) al cambiar precios o configuración; caducidad 1 min / 1 h.
- ✓ `next/image` con tamaños responsivos; fotos servidas desde CDN (Supabase Storage).
- ✓ Fuentes con `next/font` (sin bloqueo de render) y solo los pesos usados.
- ✓ Búsqueda y filtros del catálogo en el cliente sin ida al servidor.
- ✓ Carrito en `localStorage` (no consulta al servidor al abrirlo).
- ✓ Funciones en `gru1` junto a la base en `sa-east-1`; conexión pooled (pgbouncer).
- ✓ Índices en pedidos por fecha de entrega, estado, perfil y orden de ruta; productos por categoría y disponibilidad.
- ✓ GA4 cargado con `afterInteractive`, solo si hay ID.
- ✓ Service worker: estáticos con caché primero.
- ✓ Panel: filtros resueltos en el servidor, listas acotadas (200 filas en auditoría, incidencias y reclamos; una fecha de entrega por vez en pedidos) y skeletons con `Suspense`.
- ☐ Paginación real en el panel cuando haya más de 200 registros por vista.

## Por verificar antes de la venta general
- ☐ Lighthouse móvil en producción (catálogo, detalle, checkout) ≥ 90 en rendimiento.
- ☐ Activar *Vercel Speed Insights* y revisar Web Vitals reales la primera semana.
- ☐ Subir fotos reales optimizadas (≤ 300 KB, 1200 px, WebP).
- ☐ Prueba de carga básica (`prueba-de-carga.md`).
- ☐ Revisar *Supabase → Advisors → Performance* y consultas lentas (*Query Performance*) tras la primera semana.
