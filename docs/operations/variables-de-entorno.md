# Variables de entorno

| Variable | Ámbito | Descripción |
| --- | --- | --- |
| `DATABASE_URL` | servidor | Conexión pooled a PostgreSQL (Supabase pooler, puerto 6543, `?pgbouncer=true`). |
| `DIRECT_URL` | CLI | Conexión directa (puerto 5432) para migraciones y seed. |
| `NEXT_PUBLIC_BRAND_NAME` | público | Nombre de la marca (provisional: Market). |
| `NEXT_PUBLIC_BRAND_TAGLINE` | público | Lema. |
| `NEXT_PUBLIC_SITE_URL` | público | URL canónica del sitio. |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | público | Número de WhatsApp en formato internacional sin "+" (demo: 51999000111). |
| `NEXT_PUBLIC_CONTACT_EMAIL` | público | Correo de contacto (demo). |

Nunca exponer claves `service_role` ni secretos con prefijo `NEXT_PUBLIC_`. Cada ambiente (development, preview, production) tiene sus propios valores.
