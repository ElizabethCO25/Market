import "server-only"

/**
 * Límite de frecuencia básico en memoria (ventana fija por clave).
 * Suficiente para una sola instancia; en Vercel cada instancia lleva su propio contador.
 * Para un límite global, reemplazar por Upstash/Redis manteniendo esta firma.
 */
const buckets = new Map<string, { count: number; resetAt: number }>()

/** Registra un intento para `key`; devuelve false si se superó `limit` dentro de la ventana `windowMs`. */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now()
  const bucket = buckets.get(key)
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    if (buckets.size > 10_000) {
      for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k)
    }
    return true
  }
  bucket.count += 1
  return bucket.count <= limit
}
