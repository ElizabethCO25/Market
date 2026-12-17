## Qué cambia y por qué

<!-- Resumen en 2-4 líneas. Enlazar el issue o la decisión si aplica. -->

## Tipo de cambio

- [ ] Funcionalidad
- [ ] Corrección
- [ ] Documentación
- [ ] Refactor / mantenimiento
- [ ] Cambio de base de datos (incluye migración)

## Cómo se probó

<!-- Pruebas unitarias, E2E, revisión manual (móvil 390 px y desktop 1440 px). -->

## Checklist

- [ ] `npm run lint`, `npm run typecheck`, `npm test` y `npm run build` en verde
- [ ] Reglas nuevas con prueba en `src/domain/__tests__`
- [ ] Archivos y funciones nuevas con comentario de propósito (ver CONTRIBUTING.md)
- [ ] Docs actualizadas (`docs/features.md`, reglas de negocio, decisiones, CHANGELOG)
- [ ] Variables nuevas en `.env.example` y en Vercel
- [ ] Migración aditiva y RLS en tablas nuevas
- [ ] Sin secretos ni datos personales en el código, logs o URLs
