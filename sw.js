/* Service worker de Market (PWA). Estrategias:
 * - Estáticos versionados (/_next/static, /brand, /products): cache-first.
 * - Navegaciones: network-first con respaldo en caché y página /offline.
 * - Nunca se cachea: métodos distintos de GET, /panel, /api, /auth ni otros orígenes.
 */
const VERSION = "market-v1"
const STATIC = `${VERSION}-static`
const PAGES = `${VERSION}-pages`
const scope = new URL(self.registration.scope).pathname.replace(/\/$/, "")
const OFFLINE = `${scope}/offline`

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(PAGES).then((c) => c.add(OFFLINE)).then(() => self.skipWaiting()))
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

function isPrivate(path) {
  return ["/panel", "/api", "/auth", "/ingresar", "/registro", "/recuperar", "/perfil", "/pedidos", "/checkout", "/pedido-fijo", "/invitar"].some((p) => path.startsWith(scope + p))
}

self.addEventListener("fetch", (event) => {
  const req = event.request
  if (req.method !== "GET") return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin || isPrivate(url.pathname)) return

  if (/\/(_next\/static|brand|products)\//.test(url.pathname)) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) caches.open(STATIC).then((c) => c.put(req, res.clone()))
            return res
          }),
      ),
    )
    return
  }

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && res.type === "basic") caches.open(PAGES).then((c) => c.put(req, res.clone()))
          return res
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match(OFFLINE))),
    )
  }
})
