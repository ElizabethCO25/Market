import "server-only"
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "@/generated/prisma/client"

/**
 * Cliente Prisma único por proceso. Usa la conexión pooled (DATABASE_URL);
 * las migraciones usan DIRECT_URL vía prisma.config.ts.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient }

/**
 * Modo demo: sin DATABASE_URL la tienda funciona con los datos demo de `src/data/demo-data.ts`
 * (solo lectura). Sirve para previsualizar la app sin base de datos. Ver decisión 0007.
 */
export const isDemoMode = !process.env.DATABASE_URL

/** Cliente Prisma compartido. Lanza error si no hay `DATABASE_URL` (revisar `isDemoMode` antes). */
export function getDb(): PrismaClient {
  if (globalForPrisma.prisma) return globalForPrisma.prisma
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) throw new Error("DATABASE_URL no está configurada")
  const client = new PrismaClient({ adapter: new PrismaPg({ connectionString }) })
  globalForPrisma.prisma = client
  return client
}
