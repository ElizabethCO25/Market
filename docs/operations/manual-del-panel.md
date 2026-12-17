# Manual del panel interno (operación semanal)

Acceso: `https://<dominio>/panel/ingresar`. Operación ve Pedidos, Pedidos fijos, Productos, Ruta e Incidencias.
Administración ve además Reclamos, Reportes, Configuración y Auditoría, y necesita su app autenticadora (Google Authenticator, 1Password, etc.).

## Ciclo semanal

| Cuándo | Qué hacer | Dónde |
|---|---|---|
| Lunes a viernes | Actualizar precios del día (uno por uno o carga masiva CSV) | Productos y precios |
| Al llegar cada pedido | Coordinar el adelanto por WhatsApp; al recibirlo, **Confirmar 50 % de adelanto** con método y referencia | Pedidos |
| Viernes 24:00 | Cierre automático de pedidos | — |
| Sábado 00:05 | Se generan los pedidos fijos (o "Generar pedidos ahora") | Pedidos fijos |
| Sábado | Comprar con la **Lista de compra** (solo pedidos con adelanto); anotar mermas | Ruta del domingo → Lista de compra |
| Sábado / domingo temprano | Pasar pedidos a **En preparación**, marcar armado, ajustar **total final** tras pesar | Pedidos / Ruta |
| Domingo 8:00–12:00 | Ordenar paradas, pasar a **En camino**, cobrar saldo, marcar **Entregado** | Ruta del domingo |
| Lunes | Resolver incidencias (crédito, reembolso, reposición) y responder reclamos dentro de su plazo | Incidencias / Reclamos |

## Reglas que el panel hace cumplir
- Un pedido solo avanza en orden: Recepcionado → Adelanto confirmado → En preparación → En camino → Entregado. Cancelar exige motivo y devuelve el saldo a favor usado.
- Si dos personas tocan el mismo pedido a la vez, la segunda recibe un aviso y debe recargar.
- Los pedidos sin adelanto confirmado no entran en la lista de compra ni en la ruta.
- Un precio cambiado no altera pedidos ya registrados.
- Toda acción queda en Auditoría con nombre y hora.

## Carga masiva de precios
1. Descargar la plantilla (trae slugs y precios actuales). 2. Editar en Excel/Sheets y guardar como CSV.
3. Subir → revisar la vista previa (errores en rojo, variaciones > 50 % en ámbar). 4. Aplicar. 5. Si algo salió mal: **Revertir** en el historial.

## Personal
Configuración → Personal: dar o quitar rol de Operación o Administración a una cuenta que ya exista en la tienda.
