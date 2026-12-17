# Respaldos y recuperación

## Qué se respalda

| Dato | Dónde vive | Respaldo |
|---|---|---|
| Base de datos (pedidos, clientes, precios, auditoría, reclamos) | Supabase PostgreSQL | Plan Pro: respaldo diario automático, 7 días. Plan Free: **no hay respaldo restaurable** → volcado manual semanal (abajo). PITR opcional (add-on de Pro, ~2 min de pérdida máxima). |
| Cuentas (auth.users) | Supabase Auth | incluido en el volcado de la base |
| Fotos de productos | Supabase Storage, bucket `productos` | descarga periódica (abajo); son reemplazables |
| Código, migraciones, plantillas | GitHub | historial de git |
| Variables y secretos | Vercel / Supabase | registro aparte en un gestor de contraseñas de la empresa |

Libro de Reclamaciones: la norma exige conservar las hojas al menos 2 años. Están en la tabla `reclamos` y en el correo de constancia.

## Volcado manual (obligatorio mientras se use el plan Free)

Cada domingo después de la entrega, desde una máquina de confianza:

```bash
npx supabase db dump --db-url "$DIRECT_URL" -f backup/$(date +%F)-schema.sql
npx supabase db dump --db-url "$DIRECT_URL" --data-only -f backup/$(date +%F)-data.sql
```

Guardar los archivos cifrados fuera de Supabase (por ejemplo, Google Drive de la empresa con acceso restringido).
Contienen datos personales: no subirlos al repositorio ni compartirlos por chat.

## Recuperación

1. **Error humano en precios**: Panel → Productos → Carga masiva → Revertir importación, o editar el precio (queda en `precios_diarios` y `auditoria`).
2. **Pedido mal cambiado de estado**: la auditoría muestra el estado anterior; corregir desde el panel o, si es necesario, con SQL revisado por dos personas.
3. **Pérdida o corrupción de la base**:
   - Pro: *Database → Backups* → restaurar el respaldo diario (o el punto exacto con PITR). La restauración pisa los datos actuales; si hay duda, restaurar primero en un proyecto nuevo.
   - Free: crear proyecto nuevo, `psql "$DIRECT_URL" -f <schema>.sql` y luego `-f <data>.sql`; actualizar variables en Vercel.
4. **Despliegue roto**: Vercel → Deployments → *Promote* del despliegue anterior.
5. Después de cualquier restauración: verificar correlativos de pedido (`contadores_pedido`), saldos y que el cron no duplique pedidos fijos (es idempotente).

## Objetivos

- Pérdida máxima aceptable (RPO): 24 h en Pro, 7 días en Free → recomendación: pasar a Pro antes de la venta general.
- Tiempo de recuperación (RTO): 2 h.
- Simulacro de restauración en un proyecto aparte una vez por trimestre.
