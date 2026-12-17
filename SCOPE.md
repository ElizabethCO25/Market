# Alcance del MVP

Fuentes: documento de alcance funcional y UX, documento técnico y de arquitectura, prompt maestro y pantallas de Stitch
(`docs/design/`). Las decisiones que resolvieron conflictos entre fuentes están en `docs/decisions/0002`.

## Bloques de entrega

### Bloque 1 · Cimientos y tienda (este PR)
- Proyecto Next.js 16 + TypeScript estricto + Tailwind 4 + shadcn/ui con los tokens de la guía de estilos.
- Modelo de datos completo (Prisma) y seed demo editable: 50 productos, 5 categorías + Ofertas, configuración, textos legales, comunicados.
- Reglas de negocio puras con pruebas: dinero en céntimos, mínimo S/ 49 configurable, delivery S/ 7,90 / gratis desde S/ 149, fuera de zona configurable, adelanto 50 %, cierre viernes 24:00 (Lima), código `P+YYMMDD-XXX`, estados y transiciones.
- Layout: cabecera de marca desktop (solo "Iniciar sesión / Mi perfil" y carrito), menú lateral colapsable, navegación inferior móvil, footer con Libro de Reclamaciones.
- Bienvenida 0.1–0.4, catálogo con búsqueda instantánea, 6 categorías, carruseles, detalle de producto (peso/unidades), carrito persistente en panel lateral con deshacer, aviso de agotado y cambio de precio, información legal.

### Bloque 2 · Cuenta y pedido
Supabase Auth (correo + contraseña y Google), código de invitación (referidos, S/ 15 para ambos), RLS, entrega, resumen,
registro del pedido en servidor (idempotente, snapshot, correlativo diario), WhatsApp, pedido registrado, mis pedidos con
línea de tiempo, pedir lo mismo, pedido fijo, mi perfil, saldo a favor, reportar un problema, eliminación de datos y libro de reclamaciones.

### Bloque 3 · Panel y salida a producción
Login de personal con MFA, pedidos y adelantos, pagos, productos y precios (importación con validación y reversión),
configuración y personal, auditoría, reclamos, incidencias, pedidos fijos, lista de compra y ruta del domingo, GA4, PWA,
rate limiting, CSP, E2E con Playwright y guía de despliegue.

## Fuera del MVP
Pagos online, tarjetas almacenadas, WhatsApp Business API, ruteo automático con mapas, facturación electrónica/SUNAT,
app nativa, microservicios y analítica avanzada.
