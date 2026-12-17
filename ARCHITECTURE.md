# Arquitectura

Monolito modular en Next.js (App Router, Cache Components) desplegado en Vercel, con PostgreSQL gestionado en Supabase
y Prisma como capa de acceso a datos.

## Capas

| Capa | Carpeta | Contenido |
| --- | --- | --- |
| Presentación | `src/app`, `src/components` | Rutas, layouts y componentes. Sin reglas críticas. |
| Estado cliente | `src/stores` | Zustand: carrito (persistido), preferencias (distrito, bienvenida, menú) y UI efímera. |
| Aplicación | `src/server` | Casos de uso y lectura de datos (`server-only`). Bloque 2: crear pedido, etc. |
| Dominio | `src/domain` | Reglas puras y testeadas: dinero, cantidades, totales, cierre, código y estados. |
| Infraestructura | `src/server/db.ts`, `prisma/` | Prisma + adaptador `pg`. Supabase Auth/Storage en bloque 2. |

**Regla no negociable:** totales, delivery, adelanto, estados permitidos y snapshot de precios se calculan en el servidor.
El cliente solo previsualiza con las mismas funciones de `src/domain`.

## Datos

- Montos en **céntimos enteros** (`Int`). Fechas en UTC; la UI muestra hora de Lima (UTC−5 fijo).
- Tablas en español (`@@map`): `perfiles`, `direcciones`, `categorias`, `productos`, `precios_diarios`,
  `importaciones_precios`, `pedidos`, `lineas_de_pedido`, `eventos_pedido`, `pagos`, `pedidos_fijos`,
  `items_pedido_fijo`, `invitaciones`, `saldos`, `incidencias`, `reclamos`, `auditoria`, `configuracion`,
  `documentos_legales`, `comunicados`, `contadores_pedido`.
- `lineas_de_pedido` guarda el snapshot del producto y precio al crear el pedido.
- `pedidos.clave_idempotencia` es única para evitar pedidos duplicados por reintentos.
- `contadores_pedido` asigna el correlativo diario del código `P+YYMMDD-XXX` de forma atómica.
- `saldos` es un libro mayor (referidos, incidencias, uso en pedidos); el saldo es la suma.
- RLS y políticas por rol se agregan en el bloque 2 junto con Supabase Auth.

## Conexiones

- `DATABASE_URL`: conexión pooled (Supabase pooler, puerto 6543) para la app.
- `DIRECT_URL`: conexión directa para migraciones y CLI (`prisma.config.ts`).

## Caché

- `getCatalog()` y `getStoreSettings()` usan `"use cache"` con `cacheLife("minutes")` y etiquetas
  (`catalog`, `settings`). El panel invalidará con `revalidateTag` al editar precios o configuración.
- Un precio del catálogo nunca se toma como confirmado: el servidor recalcula al registrar el pedido.

## Carrito

Persistido en `localStorage` (`market-cart`), sobrevive a recargas, errores y sesión caducada. Guarda el precio al agregar
para avisar cambios de precio; los productos agotados se muestran pero no suman.

## UI

shadcn/ui (Radix) con tokens de la guía de estilos en `src/app/globals.css`; tipografías Cormorant Garamond (títulos)
y Montserrat (cuerpo) con `next/font`; íconos Lucide; `prefers-reduced-motion` respetado; áreas táctiles ≥ 44 px.
