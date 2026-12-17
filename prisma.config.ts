import "dotenv/config"
import { defineConfig } from "prisma/config"

/**
 * Migraciones y CLI usan la conexión directa (DIRECT_URL).
 * La aplicación usa la conexión pooled (DATABASE_URL) desde src/server/db.ts.
 */
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "",
  },
})
