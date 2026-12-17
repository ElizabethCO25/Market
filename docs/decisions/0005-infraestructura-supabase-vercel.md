# 0005 · Infraestructura: Supabase y Vercel

- **Fecha:** 17/12/2026
- **Contexto:** Elizabeth pidió crear los proyectos de Supabase y Vercel. Al intentar crear el proyecto de Supabase (región `sa-east-1`, São Paulo, la más cercana a Lima), la organización ya tiene 2 proyectos gratuitos activos, que es el límite del plan Free.
- **Decisión (17/12/2026):** seguir sin Supabase por ahora (opción C, elegida por Elizabeth). Supabase y Vercel se crean antes del despliegue.
- **Opciones evaluadas:** Opciones: A) pasar la organización a Pro (≈ US$ 25/mes; además habilita backups diarios, requeridos para producción). B) pausar o liberar uno de los proyectos gratuitos existentes.
- **Mientras tanto:** el bloque 1 se desarrolla y prueba con PostgreSQL 16 local (y en CI con un servicio PostgreSQL). Vercel se conecta cuando exista la base de datos, porque el build prerenderiza el catálogo.
