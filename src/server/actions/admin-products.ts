"use server"

/**
 * Server Actions del panel sobre productos y precios: edición rápida, ficha completa, fotos,
 * y carga masiva CSV (validar, aplicar, revertir). Cada cambio de precio guarda historial e invalida el catálogo.
 */

import { detectPresentation, getPresentation } from "@/domain/presentation"
import { refresh, updateTag } from "next/cache"
import { z } from "zod"
import { parseSoles } from "@/domain/money"
import { parsePriceCsv, type ImportIssue, type ImportRow } from "@/domain/price-import"
import { dbDateFromKey, limaDateKey } from "@/domain/schedule"
import type { ActionResult } from "@/features/types"
import type { Prisma } from "@/generated/prisma/client"
import { getSupabaseAdminClient, PRODUCT_BUCKET } from "@/lib/supabase/admin"
import { AdminError, adminRun, audit } from "../admin/run"
import { CATALOG_TAG } from "../catalog"
import { getDb } from "../db"
import type { Staff } from "../staff"

type Tx = Prisma.TransactionClient

function cents(value: string, label: string): number {
  try {
    const c = parseSoles(value)
    if (c <= 0) throw new Error()
    return c
  } catch {
    throw new AdminError(`${label}: monto inválido.`)
  }
}

/** Cambio de precio: actualiza el producto, guarda historial diario y audita. */
async function applyPrice(
  tx: Tx,
  staff: Staff,
  product: { id: string; name: string; priceCents: number; compareAtPriceCents: number | null },
  priceCents: number,
  compareAtPriceCents: number | null,
  importId?: string,
) {
  if (product.priceCents === priceCents && product.compareAtPriceCents === compareAtPriceCents) return
  const now = new Date()
  await tx.product.update({
    where: { id: product.id },
    data: { priceCents, compareAtPriceCents, priceUpdatedAt: now },
  })
  await tx.dailyPrice.create({
    data: {
      productId: product.id,
      importId: importId ?? null,
      priceCents,
      previousPriceCents: product.priceCents,
      compareAtPriceCents,
      effectiveDate: dbDateFromKey(limaDateKey(now)),
      createdById: staff.id,
    },
  })
  await audit(
    tx,
    staff,
    "producto.precio",
    "producto",
    product.id,
    { nombre: product.name, precio_centimos: product.priceCents, precio_regular_centimos: product.compareAtPriceCents },
    { nombre: product.name, precio_centimos: priceCents, precio_regular_centimos: compareAtPriceCents, importacion: importId ?? null },
  )
}

const quickSchema = z.object({
  id: z.uuid(),
  price: z.string().max(12).optional(),
  sellMode: z.enum(["KG", "UNIT", "BOTH"]).optional(),
  /** Presentación (kilo, unidad, atado, paquete…): fija modo de venta y etiquetas a la vez. */
  presentation: z.enum(["kilo", "peso-o-unidad", "unidad", "atado", "paquete"]).optional(),
  minGrams: z.number().int().min(100).max(5000).optional(),
  isAvailable: z.boolean().optional(),
})

/** Edición rápida desde la tabla: precio, modo de venta, mínimo y disponibilidad. */
export async function quickUpdateProductAction(input: z.input<typeof quickSchema>): Promise<ActionResult> {
  return adminRun("OPERADOR", async (staff) => {
    const data = quickSchema.parse(input)
    await getDb().$transaction(async (tx) => {
      const product = await tx.product.findUnique({ where: { id: data.id } })
      if (!product) throw new AdminError("No encontramos el producto.")
      if (data.price !== undefined) {
        const price = cents(data.price, "Precio")
        if (product.compareAtPriceCents !== null && product.compareAtPriceCents <= price) {
          throw new AdminError("El precio debe ser menor al precio regular de la promoción. Quita la promoción primero.")
        }
        await applyPrice(tx, staff, product, price, product.compareAtPriceCents)
      }
      const patch: Prisma.ProductUpdateInput = {}
      if (data.sellMode && data.sellMode !== product.sellMode) patch.sellMode = data.sellMode
      if (data.presentation && data.presentation !== detectPresentation(product.sellMode, product.unitShort)) {
        const p = getPresentation(data.presentation)
        const weight = product.unitWeightGrams > 0 ? product.unitWeightGrams : 100
        patch.sellMode = p.sellMode
        patch.unitShort = p.unitShort
        patch.unitLabel = p.unitLabel(weight)
        if (p.sellMode !== "KG" && product.unitWeightGrams <= 0) patch.unitWeightGrams = weight
      }
      if (data.minGrams && data.minGrams !== product.minGrams) patch.minGrams = data.minGrams
      if (data.isAvailable !== undefined && data.isAvailable !== product.isAvailable) patch.isAvailable = data.isAvailable
      if (Object.keys(patch).length) {
        await tx.product.update({ where: { id: product.id }, data: patch })
        await audit(
          tx,
          staff,
          data.isAvailable !== undefined ? "producto.disponibilidad" : "producto.editar",
          "producto",
          product.id,
          { nombre: product.name, modo_venta: product.sellMode, minimo_gramos: product.minGrams, disponible: product.isAvailable },
          { nombre: product.name, ...(patch as Record<string, unknown>) } as Prisma.InputJsonValue,
        )
      }
    })
    updateTag(CATALOG_TAG)
    return { ok: true, data: null }
  })
}

const productSchema = z
  .object({
    id: z.uuid().optional(),
    name: z.string().trim().min(2, "Ingresa el nombre.").max(80),
    categoryId: z.uuid("Elige una categoría."),
    description: z.string().trim().min(10, "Describe el producto (mínimo 10 caracteres).").max(400),
    origin: z.string().trim().max(80).optional().default(""),
    sellMode: z.enum(["KG", "UNIT", "BOTH"]),
    unitLabel: z.string().trim().min(2).max(30),
    unitShort: z.string().trim().min(1).max(10),
    minGrams: z.number().int().min(100).max(5000),
    stepGrams: z.number().int().min(50).max(5000),
    unitWeightGrams: z.number().int().min(0).max(5000),
    price: z.string().min(1, "Ingresa el precio."),
    promo: z.boolean(),
    promoPrice: z.string().optional().default(""),
    promoLabel: z.string().trim().max(24).optional().default(""),
    isAvailable: z.boolean(),
    isRecommended: z.boolean(),
    imageUrl: z.string().trim().max(500).optional().default(""),
  })
  .refine((d) => d.sellMode === "KG" || d.unitWeightGrams > 0, {
    path: ["unitWeightGrams"],
    message: "Indica el peso aproximado por unidad.",
  })

export type ProductInput = z.input<typeof productSchema>

function slugify(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60)
}

/** Crea o actualiza un producto completo (formulario "Cargar nuevo producto"). */
export async function saveProductAction(input: ProductInput): Promise<ActionResult<{ id: string }>> {
  return adminRun("OPERADOR", async (staff) => {
    const parsed = productSchema.safeParse(input)
    if (!parsed.success) throw new AdminError(parsed.error.issues[0]?.message ?? "Revisa los datos.")
    const d = parsed.data
    const regular = cents(d.price, "Precio regular")
    const promoPrice = d.promo ? cents(d.promoPrice, "Precio promocional") : null
    if (promoPrice !== null && promoPrice >= regular) throw new AdminError("El precio promocional debe ser menor al precio regular.")
    if (d.imageUrl && !/^(https:\/\/|\/products\/)/.test(d.imageUrl)) throw new AdminError("La imagen debe ser una URL https o una foto subida.")
    const priceCents = promoPrice ?? regular
    const compareAt = promoPrice !== null ? regular : null

    const id = await getDb().$transaction(async (tx) => {
      const base = {
        name: d.name,
        categoryId: d.categoryId,
        description: d.description,
        origin: d.origin || null,
        sellMode: d.sellMode,
        unitLabel: d.unitLabel,
        unitShort: d.unitShort,
        minGrams: d.minGrams,
        stepGrams: d.stepGrams,
        unitWeightGrams: d.unitWeightGrams,
        promoLabel: d.promo ? d.promoLabel || null : null,
        isAvailable: d.isAvailable,
        isRecommended: d.isRecommended,
        imageUrl: d.imageUrl || null,
      }
      if (d.id) {
        const product = await tx.product.findUnique({ where: { id: d.id } })
        if (!product) throw new AdminError("No encontramos el producto.")
        await tx.product.update({ where: { id: d.id }, data: base })
        await applyPrice(tx, staff, product, priceCents, compareAt)
        await audit(tx, staff, "producto.editar", "producto", d.id, { nombre: product.name }, { nombre: d.name })
        return d.id
      }
      let slug = slugify(d.name) || "producto"
      if (await tx.product.findUnique({ where: { slug } })) slug = `${slug}-${Date.now().toString(36).slice(-4)}`
      const max = await tx.product.aggregate({ _max: { sortOrder: true } })
      const created = await tx.product.create({
        data: { ...base, slug, priceCents, compareAtPriceCents: compareAt, sortOrder: (max._max.sortOrder ?? 0) + 1 },
      })
      await tx.dailyPrice.create({
        data: {
          productId: created.id,
          priceCents,
          compareAtPriceCents: compareAt,
          effectiveDate: dbDateFromKey(limaDateKey(new Date())),
          createdById: staff.id,
        },
      })
      await audit(tx, staff, "producto.crear", "producto", created.id, null, { nombre: d.name, precio_centimos: priceCents })
      return created.id
    })
    updateTag(CATALOG_TAG)
    return { ok: true, data: { id } }
  })
}

const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }
const MAX_IMAGE_BYTES = 2 * 1024 * 1024

/** Sube una foto a Supabase Storage (bucket público "productos") y devuelve su URL pública. */
export async function uploadProductImageAction(form: FormData): Promise<ActionResult<{ url: string }>> {
  return adminRun("OPERADOR", async () => {
    const file = form.get("file")
    if (!(file instanceof File)) throw new AdminError("Elige una imagen.")
    const ext = IMAGE_TYPES[file.type]
    if (!ext) throw new AdminError("Usa una imagen JPG, PNG o WebP.")
    if (file.size > MAX_IMAGE_BYTES) throw new AdminError("La imagen pesa más de 2 MB.")
    const supabase = getSupabaseAdminClient()
    if (!supabase) throw new AdminError("Falta configurar Supabase Storage en el servidor.")
    const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`
    const { error } = await supabase.storage.from(PRODUCT_BUCKET).upload(path, file, { contentType: file.type, upsert: false })
    if (error) throw new AdminError("No pudimos subir la imagen. Inténtalo otra vez.")
    const { data } = supabase.storage.from(PRODUCT_BUCKET).getPublicUrl(path)
    return { ok: true, data: { url: data.publicUrl } }
  })
}

/* ───────────── Importación diaria de precios ───────────── */

export interface ImportPreview {
  importId: string | null
  rows: ImportRow[]
  errors: ImportIssue[]
}

async function loadImportProducts() {
  return getDb().product.findMany({
    where: { isActive: true },
    select: { id: true, slug: true, name: true, priceCents: true, compareAtPriceCents: true, isAvailable: true },
  })
}

/** Paso 1: valida el CSV y registra la importación como VALIDADA (o RECHAZADA si tiene errores). */
export async function validatePriceImportAction(fileName: string, text: string): Promise<ActionResult<ImportPreview>> {
  return adminRun("OPERADOR", async (staff) => {
    if (text.length > 200_000) throw new AdminError("El archivo es demasiado grande (máximo 200 KB).")
    const { rows, errors } = parsePriceCsv(text, await loadImportProducts())
    const record = await getDb().priceImport.create({
      data: {
        fileName: fileName.slice(0, 120) || "precios.csv",
        status: errors.length ? "RECHAZADA" : "VALIDADA",
        rowCount: rows.length,
        errors: errors.length ? (errors as unknown as Prisma.InputJsonValue) : undefined,
        createdById: staff.id,
      },
    })
    return { ok: true, data: { importId: errors.length ? null : record.id, rows, errors } }
  })
}

/** Paso 2: aplica una importación validada. Vuelve a validar contra los precios actuales (todo o nada). */
export async function applyPriceImportAction(importId: string, text: string): Promise<ActionResult<{ applied: number }>> {
  return adminRun("OPERADOR", async (staff) => {
    const id = z.uuid().parse(importId)
    const applied = await getDb().$transaction(async (tx) => {
      const record = await tx.priceImport.findUnique({ where: { id } })
      if (!record || record.status !== "VALIDADA") throw new AdminError("La importación ya no está disponible para aplicar.")
      const products = await tx.product.findMany({ where: { isActive: true } })
      const { rows, errors } = parsePriceCsv(text, products)
      if (errors.length || rows.length !== record.rowCount) throw new AdminError("El archivo cambió desde la validación. Vuelve a cargarlo.")
      const byId = new Map(products.map((p) => [p.id, p]))
      for (const row of rows) {
        const product = byId.get(row.productId)!
        await applyPrice(tx, staff, product, row.priceCents, row.compareAtPriceCents, id)
        if (row.isAvailable !== null && row.isAvailable !== product.isAvailable) {
          await tx.product.update({ where: { id: product.id }, data: { isAvailable: row.isAvailable } })
        }
      }
      await tx.priceImport.update({ where: { id }, data: { status: "APLICADA", appliedAt: new Date() } })
      await audit(tx, staff, "importacion.aplicar", "importacion_precios", id, null, { archivo: record.fileName, filas: rows.length })
      return rows.length
    })
    updateTag(CATALOG_TAG)
    return { ok: true, data: { applied } }
  })
}

/** Revierte una importación aplicada: restaura el precio anterior de cada producto que no cambió después. */
export async function revertPriceImportAction(importId: string): Promise<ActionResult<{ reverted: number; skipped: number }>> {
  return adminRun("OPERADOR", async (staff) => {
    const id = z.uuid().parse(importId)
    const result = await getDb().$transaction(async (tx) => {
      const record = await tx.priceImport.findUnique({ where: { id }, include: { prices: true } })
      if (!record || record.status !== "APLICADA") throw new AdminError("Solo se pueden revertir importaciones aplicadas.")
      let reverted = 0
      let skipped = 0
      for (const price of record.prices) {
        const product = await tx.product.findUnique({ where: { id: price.productId } })
        // Si el precio cambió después de la importación, no se pisa ese cambio posterior.
        if (!product || product.priceCents !== price.priceCents || price.previousPriceCents === null) {
          skipped += 1
          continue
        }
        const previousCompare = await tx.dailyPrice.findFirst({
          where: { productId: product.id, createdAt: { lt: price.createdAt } },
          orderBy: { createdAt: "desc" },
          select: { compareAtPriceCents: true },
        })
        await applyPrice(tx, staff, product, price.previousPriceCents, previousCompare?.compareAtPriceCents ?? null)
        reverted += 1
      }
      await tx.priceImport.update({ where: { id }, data: { status: "REVERTIDA", revertedAt: new Date() } })
      await audit(tx, staff, "importacion.revertir", "importacion_precios", id, null, { archivo: record.fileName, revertidos: reverted, omitidos: skipped })
      return { reverted, skipped }
    })
    updateTag(CATALOG_TAG)
    refresh()
    return { ok: true, data: result }
  })
}
