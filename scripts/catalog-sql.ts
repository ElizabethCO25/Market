/**
 * Genera el SQL que carga el catálogo de prisma/data/catalogo.ts en Supabase (idempotente).
 * - Inserta o actualiza cada producto por `slug`.
 * - Desactiva (activo = false) los productos que no están en el catálogo. No borra nada.
 * Uso: npx tsx scripts/catalog-sql.ts > /tmp/catalogo.sql   (luego ejecutarlo en el SQL editor)
 */
import { getPresentation } from "../src/domain/presentation"
import { CATALOG } from "../prisma/data/catalogo"

const q = (v: string) => `'${v.replace(/'/g, "''")}'`
const rows = CATALOG.map((item, i) => {
  const p = getPresentation(item.presentation)
  const min = item.min ?? 500
  const step = min === 1000 ? 500 : min
  const weight = p.sellMode === "KG" ? 0 : (item.weight ?? 0)
  if (p.sellMode !== "KG" && weight <= 0) throw new Error(`Falta el peso de ${item.slug}`)
  const image = item.photo ? q(`/products/${item.slug}.webp`) : "NULL"
  return `(gen_random_uuid(), ${q(item.slug)}, ${q(item.name)}, ${q(item.description)}, (SELECT id FROM categorias WHERE slug = ${q(item.category)}), ${image}, ${q(p.sellMode)}::"SellMode", ${q(p.unitLabel(weight))}, ${q(p.unitShort)}, ${item.price}, ${min}, ${step}, ${weight}, ${i + 1}, now())`
})

console.log(`BEGIN;
INSERT INTO productos (id, slug, nombre, descripcion, categoria_id, imagen_url, modo_venta, unidad_etiqueta, unidad_corta, precio_centimos, minimo_gramos, incremento_gramos, peso_unidad_gramos, orden, actualizado_en)
VALUES
${rows.join(",\n")}
ON CONFLICT (slug) DO UPDATE SET
  nombre = EXCLUDED.nombre, descripcion = EXCLUDED.descripcion, categoria_id = EXCLUDED.categoria_id,
  imagen_url = EXCLUDED.imagen_url, modo_venta = EXCLUDED.modo_venta, unidad_etiqueta = EXCLUDED.unidad_etiqueta,
  unidad_corta = EXCLUDED.unidad_corta, precio_centimos = EXCLUDED.precio_centimos, precio_regular_centimos = NULL,
  etiqueta_promocion = NULL, minimo_gramos = EXCLUDED.minimo_gramos, incremento_gramos = EXCLUDED.incremento_gramos,
  peso_unidad_gramos = EXCLUDED.peso_unidad_gramos, orden = EXCLUDED.orden, disponible = true, activo = true,
  precio_actualizado_en = now(), actualizado_en = now();
UPDATE productos SET activo = false, actualizado_en = now() WHERE slug NOT IN (${CATALOG.map((c) => q(c.slug)).join(", ")});
INSERT INTO auditoria (id, accion, entidad, despues) VALUES (gen_random_uuid(), 'catalogo.carga', 'producto', '{"productos": ${CATALOG.length}, "fuente": "prisma/data/catalogo.ts"}'::jsonb);
COMMIT;`)
