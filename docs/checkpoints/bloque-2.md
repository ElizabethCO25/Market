# Checkpoint · Bloque 2 (cuenta y pedido)

Fecha: 17/12/2026 · Commit `aa4abf4`

## Entregado
- **Cuentas** con Supabase Auth: registro e ingreso con correo y contraseña, Google, recuperación con código de 6 dígitos, sesión por cookies (`@supabase/ssr`) y perfil creado al primer ingreso (`ensureProfile`).
- **Base de datos en Supabase** (`sa-east-1`): todas las tablas, RLS activada en todas (sin acceso directo desde el navegador; la app usa Prisma en el servidor), restricciones de reglas de negocio en la base y datos demo del catálogo.
- **Checkout** en dos pasos (entrega → resumen) con totales recalculados en el servidor, registro idempotente, snapshot de precios, correlativo diario `P+YYMMDD-XXX` y continuación por WhatsApp.
- **Mis pedidos** con línea de tiempo, detalle, "pedir lo mismo", cancelación antes del cierre y "Reportar un problema" (incidencia con motivo y detalle).
- **Pedido fijo** semanal (lista, pausar, saltar una semana).
- **Referidos** (un código por persona, S/ 15 para ambos) y **saldo a favor** como libro mayor.
- **Mi perfil**: datos, direcciones, consentimiento y solicitud de eliminación de datos.
- **Libro de Reclamaciones** virtual con hoja numerada `LR-AAAA-NNN`, PDF y correo de constancia.
- Límites de uso por persona/IP en pedidos, incidencias, invitaciones y reclamos.

## Verificación
Lint, typecheck, 32 pruebas unitarias y build en verde; CI "verify" en verde en el PR #1. Recorrido completo de cliente probado en 390 px y 1440 px contra Supabase local.

## Pendiente / riesgos que pasaron al bloque 3
- Panel interno para confirmar adelantos y mover estados (hasta entonces solo por base de datos).
- Configuración del Dashboard de Supabase (URLs de Auth, Google, SMTP) a cargo de Elizabeth.
