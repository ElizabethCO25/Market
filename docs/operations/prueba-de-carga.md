# Prueba de carga básica (antes de la venta general)

## Objetivo
Confirmar que el pico de los viernes por la noche (cierre a las 24:00) no degrada la tienda ni el registro de pedidos.
Supuesto de volumen inicial: 300 clientes activos, pico de 50 usuarios simultáneos, 30 pedidos en 10 minutos.

## Escenarios (k6)
1. **Catálogo**: 50 usuarios virtuales navegando `/`, categorías y detalle durante 5 min.
2. **Registro de pedidos**: 10 usuarios de prueba registrando pedidos en paralelo durante 2 min (con cuentas y datos de prueba en un entorno Preview apuntando a un proyecto de Supabase de staging, **nunca** a producción con clientes reales).

```js
// load/catalogo.k6.js — k6 run load/catalogo.k6.js -e BASE=https://<preview>.vercel.app
import http from "k6/http"
import { check, sleep } from "k6"
export const options = {
  stages: [{ duration: "1m", target: 50 }, { duration: "3m", target: 50 }, { duration: "1m", target: 0 }],
  thresholds: { http_req_failed: ["rate<0.01"], http_req_duration: ["p(95)<800"] },
}
export default function () {
  const r = http.get(`${__ENV.BASE}/`)
  check(r, { "200": (res) => res.status === 200 })
  sleep(Math.random() * 3 + 1)
}
```

El escenario 2 se ejecuta con el recorrido de Playwright (`e2e/journeys.spec.ts`, primer test) en paralelo
(`npx playwright test --repeat-each=10 --workers=10 -g "cliente"`) contra el entorno de staging.

## Criterios de aceptación
- Errores < 1 %; p95 del catálogo < 800 ms; p95 de registrar pedido < 2 s.
- Sin códigos de pedido duplicados ni saltos raros en `contadores_pedido`.
- Conexiones de la base por debajo del 70 % del límite del plan (*Supabase → Reports*).

## Registro
Anotar fecha, entorno, resultados y acciones en `docs/checkpoints/` antes de abrir la venta general.
