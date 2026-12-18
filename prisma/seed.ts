/**
 * Seed idempotente: categorías, 50 productos demo, configuración inicial, comunicados y textos legales.
 * Uso: `npm run db:seed`. Los datos viven en `src/data/demo-data.ts` (compartidos con el modo demo).
 */

import "dotenv/config"
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "../src/generated/prisma/client"
import { DEFAULT_SETTINGS } from "../src/domain/settings"
import { ANNOUNCEMENTS, CATEGORIES, LEGAL_DOCUMENTS, PRODUCTS, toProductInput } from "../src/data/demo-data"

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DIRECT_URL ?? process.env.DATABASE_URL }),
})

async function main() {
  // Idempotente: se puede ejecutar varias veces sin duplicar.
  const categoryIds = new Map<string, string>()
  for (const c of CATEGORIES) {
    const cat = await prisma.category.upsert({ where: { slug: c.slug }, update: { ...c }, create: { ...c } })
    categoryIds.set(c.slug, cat.id)
  }

  for (const [i, row] of PRODUCTS.entries()) {
    const data = { ...toProductInput(row, i), categoryId: categoryIds.get(row.category)! }
    await prisma.product.upsert({ where: { slug: data.slug }, update: {}, create: data })
  }

  await prisma.setting.upsert({
    where: { key: "store" },
    update: {},
    create: { key: "store", value: JSON.parse(JSON.stringify(DEFAULT_SETTINGS)) },
  })

  for (const doc of LEGAL_DOCUMENTS) {
    // Solo reemplaza el texto guardado si el del código tiene una versión mayor.
    const current = await prisma.legalDocument.findUnique({ where: { slug: doc.slug }, select: { version: true } })
    if (!current) await prisma.legalDocument.create({ data: doc })
    else if ((doc.version ?? 1) > current.version) await prisma.legalDocument.update({ where: { slug: doc.slug }, data: doc })
  }

  if ((await prisma.announcement.count()) === 0) {
    await prisma.announcement.createMany({ data: ANNOUNCEMENTS })
  }

  console.log(`Seed listo: ${CATEGORIES.length} categorías, ${PRODUCTS.length} productos.`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
