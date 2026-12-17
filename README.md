# Market

PWA de compra semanal de frutas, verduras y hierbas con entrega a domicilio en seis distritos de Lima
(Jesús María, San Isidro, Magdalena del Mar, Miraflores, Lince y San Borja).

> "Market" es un nombre provisional. La marca se configura con las variables `NEXT_PUBLIC_BRAND_*`.

El MVP **no cobra en línea**: el cliente arma su pedido, el servidor calcula el total, el pedido se registra
con un código `P+YYMMDD-XXX` y se continúa por WhatsApp para coordinar el adelanto del 50 %.

## Requisitos

- Node.js 22.12 o superior
- PostgreSQL 16 (local o Supabase)

## Puesta en marcha local

```bash
cp .env.example .env          # ajusta DATABASE_URL / DIRECT_URL
npm install                   # también genera el cliente Prisma
npm run db:migrate            # aplica migraciones
npm run db:seed               # catálogo demo de 50 productos, configuración y textos legales
npm run dev
```

## Scripts

| Script | Uso |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run lint` | ESLint |
| `npm run typecheck` | Tipos de rutas + `tsc` |
| `npm test` | Pruebas unitarias (Vitest) |
| `npm run db:migrate` / `db:deploy` / `db:seed` | Prisma |

## Documentación

- [SCOPE.md](SCOPE.md): alcance, bloques de entrega y qué no se implementa
- [TECH_STACK.md](TECH_STACK.md): versiones exactas
- [ARCHITECTURE.md](ARCHITECTURE.md): capas, datos y reglas críticas
- [docs/design](docs/design): sistema de diseño de Stitch
- [docs/decisions](docs/decisions): decisiones registradas
- [docs/checkpoints](docs/checkpoints): checkpoint por bloque
- [docs/operations](docs/operations): operación, variables y despliegue

## Ramas

`main` = producción · `develop` = integración · `feature/*` (o `claude/*`) = trabajo. Todo cambio entra por PR con
lint, typecheck, tests y build en verde. Commits con Conventional Commits.
