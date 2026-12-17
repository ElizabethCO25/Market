# Supabase: proyecto y configuración

- Proyecto: **market** · región `sa-east-1` (São Paulo, la más cercana a Lima)
- URL de API: `https://cwngoyamgsxstytawwel.supabase.co`
- Tablas, RLS, reglas de negocio y datos demo del catálogo: aplicados (migraciones `prisma/migrations/*`, registradas en `_prisma_migrations` para que `prisma migrate deploy` continúe desde ahí).

## Variables (Vercel y `.env` local)

| Variable | Dónde se obtiene | Visibilidad |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL de arriba | pública |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Dashboard → Project Settings → API Keys (publishable) | pública |
| `DATABASE_URL` | Dashboard → Connect → *Transaction pooler* (puerto 6543) + `?pgbouncer=true` | **solo servidor** |
| `DIRECT_URL` | Dashboard → Connect → *Session pooler* (puerto 5432) | **solo servidor** |
| `SUPABASE_SERVICE_ROLE_KEY` | No se usa en el MVP; no configurarla en el navegador | **solo servidor** |

## Pasos pendientes en el Dashboard (no se pueden hacer desde el repositorio)

1. **Authentication → URL Configuration**: *Site URL* = dominio de la app; *Redirect URLs* = `https://<dominio>/auth/callback` y `http://localhost:3000/auth/callback`.
2. **Authentication → Sign In / Providers → Email**: confirmar correo activado; longitud mínima de contraseña 8.
3. **Authentication → Sign In / Providers → Google**: activar con *Client ID* y *Secret* de Google Cloud (OAuth, origen autorizado = dominio; redirect = `https://cwngoyamgsxstytawwel.supabase.co/auth/v1/callback`).
4. **Authentication → Emails → Templates**: copiar `supabase/templates/recovery.html` (código de 6 dígitos) y `confirmation.html`. Para envíos reales, configurar SMTP propio (el de Supabase tiene un límite muy bajo).

Desarrollo local: `npx supabase start` replica esta configuración (`supabase/config.jsonc`).
