# 0009 · Generación semanal de pedidos fijos con Vercel Cron

- **Fecha:** 17/12/2026
- **Contexto:** la regla de negocio dice que si el cliente con pedido fijo no responde antes del cierre, el pedido se confirma con su lista vigente, salvo que esté pausado o haya saltado la semana.
- **Opciones:** (1) generar a mano desde el panel; (2) cron de Vercel; (3) `pg_cron` en Supabase.
- **Decisión:** cron de Vercel (`vercel.json`, `5 5 * * 6` = sábado 00:05 hora de Lima) que llama a `/api/cron/pedidos-fijos` con `Authorization: Bearer CRON_SECRET`. Además, la administradora tiene el botón "Generar pedidos ahora" en Panel → Pedidos fijos.
- **Justificación:** reutiliza las mismas reglas del checkout (`buildOrderDraft`) desde el servidor de la app, sin duplicar lógica en SQL. La generación es **idempotente** (clave `fijo:{id}:{fecha}`), así que un reintento del cron o el botón manual no duplican pedidos.
- **Reglas aplicadas:** se omite el pedido fijo pausado, el que saltó la semana o el que no tiene celular; los productos agotados se excluyen; si el resultado queda bajo el mínimo no se genera y se informa el motivo. El saldo a favor no se aplica automáticamente.
- **Impacto:** si se cambia el día u hora de cierre en Configuración, también hay que ajustar el horario en `vercel.json` (el cron no lee la configuración). Requiere `CRON_SECRET` en Vercel; sin él la ruta responde 401.
