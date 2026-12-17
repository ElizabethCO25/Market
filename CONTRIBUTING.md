# Guía de contribución

Cómo trabajar en este repositorio sin romper reglas de negocio ni seguridad. Léela junto con
[ARCHITECTURE.md](ARCHITECTURE.md) y [docs/domain/reglas-de-negocio.md](docs/domain/reglas-de-negocio.md).

## Flujo de trabajo

1. Crear una rama desde `develop`: `feature/<tema>`, `fix/<tema>` o `docs/<tema>`.
2. Commits pequeños con [Conventional Commits](https://www.conventionalcommits.org/es/): `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `build:`, `chore:`.
3. Abrir un PR hacia `develop` usando la plantilla. CI debe quedar en verde (`verify` y `e2e`).
4. Revisar la Preview de Vercel. Fusionar con *squash*.
5. Para publicar: PR `develop → main` (ver [docs/operations/despliegue.md](docs/operations/despliegue.md)).

`main` siempre está desplegable. Nada se sube directo a `main` ni a `develop`.

## Antes de abrir un PR

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e   # si tocaste checkout, panel, auth o precios (requiere Supabase local)
```

## Convenciones de código

- **TypeScript estricto.** Sin `any`; tipos derivados de zod o Prisma cuando existan.
- **Dinero en céntimos enteros** (`Cents`). Nunca `float` para montos. Formato con `formatPEN`.
- **Fechas en UTC**; mostrar en hora de Lima con las funciones de `src/domain/schedule.ts`.
- **Reglas de negocio en `src/domain`**, puras y con prueba. Ni componentes ni Server Actions deben duplicarlas.
- **El servidor decide**: totales, precios, estados y permisos se calculan y validan en `src/server`. El navegador solo previsualiza.
- **Server Actions** devuelven `ActionResult` (`ok`/`fail`), validan con zod y usan `requireProfile()` (clientes) o `adminRun(rol, …)` (panel).
- **Toda acción del panel** que cambie datos llama a `audit()` con antes y después.
- **Caché**: solo datos públicos con `"use cache"` y etiqueta; invalidar con `updateTag()` tras cambios.
- **UI**: componentes de `src/components/ui` (shadcn) y tokens de `globals.css`; textos en español peruano; áreas táctiles ≥ 44 px.
- **Nombres**: código en inglés, tablas y textos visibles en español (`@@map`).

## Comentarios y documentación en el código

- Cada archivo empieza con un comentario `/** … */` que explica **para qué existe** (va después de `"use client"` o `"use server"`).
- Cada función, constante o clase exportada fuera de componentes visuales lleva JSDoc de una línea con **qué hace y qué regla aplica**.
- Comentar el **porqué** (regla de negocio, decisión, caso borde), no repetir el **qué** que ya dice el código.
- Si un comentario cita una decisión, enlazarla: `Ver decisión 0009`.
- Al cambiar el comportamiento, actualizar el comentario en el mismo commit.

## Cambios de base de datos

1. Editar `prisma/schema.prisma`.
2. Crear la migración en `prisma/migrations/<timestamp>_<nombre>/migration.sql` (`npm run db:migrate` en local).
3. Migraciones **aditivas**; si una es destructiva, documentar el plan de vuelta atrás en el PR.
4. Tabla nueva → activar RLS en la misma migración.
5. Restricciones de negocio también en la base (`CHECK`, `UNIQUE`).
6. Aplicar en Supabase con `prisma migrate deploy` antes de fusionar a `main`.

## Documentación

- Funcionalidad nueva → actualizar [docs/features.md](docs/features.md) y, si cambia una regla, [docs/domain/reglas-de-negocio.md](docs/domain/reglas-de-negocio.md).
- Decisión de arquitectura, seguridad o alcance → nuevo archivo en `docs/decisions/` (fecha, contexto, opciones, decisión, justificación, impacto).
- Cada entrega → entrada en [CHANGELOG.md](CHANGELOG.md).
- Variables nuevas → `.env.example` y [docs/operations/variables-de-entorno.md](docs/operations/variables-de-entorno.md).

## Seguridad

- Nunca subir `.env`, claves ni volcados de base. Nunca usar prefijo `NEXT_PUBLIC_` para secretos.
- No registrar datos personales en logs, URLs ni analítica.
- Reportar vulnerabilidades según [SECURITY.md](SECURITY.md).
