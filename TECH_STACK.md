# Stack tecnológico (versiones fijadas)

Fijado el 17/12/2026. No actualizar majors sin una decisión registrada en `docs/decisions/`.

| Capa | Paquete | Versión |
| --- | --- | --- |
| Runtime | Node.js | ≥ 22.12 (CI usa 22) |
| Framework | next | 16.5.3 (Active LTS; ver decisión 0001) |
| UI | react / react-dom | 19.3.1 |
| Lenguaje | typescript | 5.9.3 (strict) |
| Estilos | tailwindcss | 4.3.3 |
| Componentes | shadcn/ui (estilo new-york, Radix) | componentes copiados al repo; radix-ui 1.9.0 |
| Utilidades UI | class-variance-authority / clsx / tailwind-merge / tw-animate-css | 0.7.x / 2.1.1 / 3.7.3 / 1.5.0 |
| Íconos | lucide-react | 1.94.0 |
| Toasts | sonner | ver package-lock |
| Estado cliente | zustand | 5.1.0 (carrito persistido en localStorage) |
| Validación | zod | 4.6.7 |
| ORM | prisma / @prisma/client / @prisma/adapter-pg | 7.10.1 |
| Driver | pg | 8.23.1 |
| Tests unitarios | vitest | 5.1.2 |
| E2E | @playwright/test | se agrega en el bloque 3 (1.66.x) |
| Auth / Storage | @supabase/ssr, @supabase/supabase-js | se agregan en el bloque 2 |
| Deploy | Vercel | — |
| Analítica | Google Analytics 4 | eventos tipados en `src/lib/analytics.ts`; script en el bloque 3 |

Las versiones exactas de dependencias transitivas quedan en `package-lock.json` (se instala con `npm ci`).
