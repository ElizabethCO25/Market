# Checkpoint · Bloque 1 (cimientos y tienda)

Fecha: 17/12/2026

## Entregado
- Proyecto base, tokens de diseño, componentes shadcn adaptados, documentación y CI.
- Prisma: esquema completo del MVP, migración inicial y seed demo idempotente.
- Dominio con 25 pruebas unitarias.
- Tienda: cabecera desktop nueva, menú lateral colapsable, navegación móvil, footer, bienvenida 0.1–0.4, catálogo con búsqueda y filtros, detalle de producto (peso/unidades), carrito persistente con deshacer, avisos de agotado y cambio de precio, selector de distrito, información legal.
- Rutas del bloque 2 con marcador "En construcción" para no dejar enlaces rotos.

## Verificación
`npm run lint`, `npm run typecheck`, `npm test` y `npm run build` en verde. Revisión visual en 390 px y 1440 px.

## Pendiente / riesgos
- Supabase: límite de proyectos gratuitos (ver decisión 0005).
- Fotos: solo 6 productos tienen foto (las del diseño); el resto muestra un marcador hasta cargar fotos desde el panel.
- La sesión real llega en el bloque 2; hoy la cabecera siempre muestra "Iniciar sesión".
