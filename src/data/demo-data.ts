/**
 * Datos demo editables (catálogo inicial de 50 productos tomado del prototipo de Stitch).
 * Precios en céntimos. Todo es editable luego desde el panel (bloque 3).
 */
export const CATEGORIES = [
  { slug: "frutas", name: "Frutas", icon: "apple", sortOrder: 1 },
  { slug: "verduras", name: "Verduras", icon: "leaf", sortOrder: 2 },
  { slug: "germinados", name: "Germinados", icon: "sprout", sortOrder: 3 },
  { slug: "hierbas", name: "Hierbas", icon: "flower", sortOrder: 4 },
  { slug: "tuberculos", name: "Tubérculos", icon: "carrot", sortOrder: 5 },
] as const

type Row = {
  name: string
  category: (typeof CATEGORIES)[number]["slug"]
  unitLabel: string
  unitShort: string
  price: number
  origin: string
  description?: string
  sellMode?: "KG" | "UNIT" | "BOTH"
  minGrams?: number
  unitWeightGrams?: number
  frequent?: boolean
  recommended?: boolean
  promoLabel?: string
  compareAt?: number
  soldOut?: boolean
  image?: string
}

const GENERIC = "Producto fresco seleccionado para entrega semanal el domingo."

/** Catálogo demo de 50 productos (seed y modo demo). Precios en céntimos. */
export const PRODUCTS: Row[] = [
  { name: "Palta fuerte", category: "frutas", unitLabel: "Por kilo", unitShort: "kg", price: 1190, origin: "Valle de Mala, Lima", description: "Paltas seleccionadas en punto medio de maduración para durar toda la semana.", sellMode: "BOTH", unitWeightGrams: 250, frequent: true, image: "/products/palta-fuerte.webp" },
  { name: "Tomate italiano", category: "verduras", unitLabel: "Por kilo", unitShort: "kg", price: 650, origin: "Huaral, Lima", description: "Tomates firmes y jugosos, ideales para ensaladas y aderezos diarios.", sellMode: "BOTH", unitWeightGrams: 150, frequent: true, image: "/products/tomate-italiano.webp" },
  { name: "Mandarina satsuma", category: "frutas", unitLabel: "Por kilo", unitShort: "kg", price: 580, origin: "Cañete, Lima", description: "Sin pepa, fáciles de pelar y con dulzor equilibrado de cosecha reciente.", sellMode: "BOTH", unitWeightGrams: 140, recommended: true, image: "/products/mandarina-satsuma.webp" },
  { name: "Lechuga seda", category: "verduras", unitLabel: "Por unidad", unitShort: "und", price: 420, origin: "Pachacámac, Lima", description: "Hojas frescas y crujientes, listas para lavar y servir en casa.", recommended: true, image: "/products/lechuga-seda.webp" },
  { name: "Fresa seleccionada", category: "frutas", unitLabel: "Por kilo", unitShort: "kg", price: 1450, origin: "Huaura, Lima", description: "Fresas dulces de calibre parejo, empacadas en bandeja ventilada.", frequent: true, promoLabel: "10 % OFF", compareAt: 1600, image: "/products/fresa-seleccionada.webp" },
  { name: "Culantro fresco", category: "hierbas", unitLabel: "Por atado", unitShort: "atado", price: 250, origin: "Lurín, Lima", description: "Atado aromático de hojas verdes y tallos tiernos recién cortados.", image: "/products/culantro-fresco.webp" },
  { name: "Mango kent", category: "frutas", unitLabel: "Por kilo", unitShort: "kg", price: 890, origin: "Piura", description: "Pulpa dulce y sin fibra. Vuelve en la lista de la próxima semana.", soldOut: true },
  { name: "Plátano de seda", category: "frutas", unitLabel: "Por kilo", unitShort: "kg", price: 490, origin: "Piura", recommended: true },
  { name: "Papaya selva", category: "frutas", unitLabel: "Por unidad", unitShort: "und", price: 750, origin: "Chanchamayo", frequent: true, promoLabel: "15 % OFF", compareAt: 863 },
  { name: "Manzana Israel", category: "frutas", unitLabel: "Por kilo", unitShort: "kg", price: 680, origin: "Mala, Lima", sellMode: "BOTH", unitWeightGrams: 180, recommended: true },
  { name: "Naranja de jugo", category: "frutas", unitLabel: "Por kilo", unitShort: "kg", price: 440, origin: "Chanchamayo", sellMode: "BOTH", unitWeightGrams: 180, frequent: true, recommended: true, promoLabel: "2da al 20 %", compareAt: 506 },
  { name: "Uva red globe", category: "frutas", unitLabel: "Por kilo", unitShort: "kg", price: 950, origin: "Ica" },
  { name: "Arándanos frescos", category: "frutas", unitLabel: "Por bandeja", unitShort: "bandeja", price: 890, origin: "Barranca, Lima", frequent: true, recommended: true, promoLabel: "Precio especial", compareAt: 1024 },
  { name: "Limón sutil", category: "frutas", unitLabel: "Por kilo", unitShort: "kg", price: 520, origin: "Piura", sellMode: "BOTH", unitWeightGrams: 180, frequent: true, recommended: true },
  { name: "Piña golden", category: "frutas", unitLabel: "Por unidad", unitShort: "und", price: 850, origin: "Satipo" },
  { name: "Sandía sin pepa", category: "frutas", unitLabel: "Por unidad", unitShort: "und", price: 1290, origin: "Cañete, Lima" },
  { name: "Melón coquito", category: "frutas", unitLabel: "Por unidad", unitShort: "und", price: 690, origin: "Huaral, Lima" },
  { name: "Maracuyá", category: "frutas", unitLabel: "Por kilo", unitShort: "kg", price: 620, origin: "Huaral, Lima" },
  { name: "Granadilla", category: "frutas", unitLabel: "Por kilo", unitShort: "kg", price: 980, origin: "Oxapampa" },
  { name: "Pera de agua", category: "frutas", unitLabel: "Por kilo", unitShort: "kg", price: 840, origin: "Mala, Lima" },
  { name: "Durazno blanquillo", category: "frutas", unitLabel: "Por kilo", unitShort: "kg", price: 1050, origin: "Huarochirí, Lima" },
  { name: "Cebolla roja", category: "verduras", unitLabel: "Por kilo", unitShort: "kg", price: 380, origin: "Arequipa", sellMode: "BOTH", unitWeightGrams: 180, frequent: true, recommended: true },
  { name: "Zanahoria criolla", category: "verduras", unitLabel: "Por kilo", unitShort: "kg", price: 320, origin: "Huaral, Lima", frequent: true },
  { name: "Pimiento rojo", category: "verduras", unitLabel: "Por kilo", unitShort: "kg", price: 790, origin: "Huaral, Lima" },
  { name: "Zapallo macre", category: "verduras", unitLabel: "Por kilo", unitShort: "kg", price: 410, origin: "Cañete, Lima" },
  { name: "Brócoli fresco", category: "verduras", unitLabel: "Por unidad", unitShort: "und", price: 480, origin: "Pachacámac, Lima", frequent: true, recommended: true, promoLabel: "10 % OFF", compareAt: 533 },
  { name: "Espinaca bebé", category: "verduras", unitLabel: "Por bolsa", unitShort: "bolsa", price: 450, origin: "Pachacámac, Lima", recommended: true },
  { name: "Pepino holandés", category: "verduras", unitLabel: "Por unidad", unitShort: "und", price: 320, origin: "Lurín, Lima" },
  { name: "Vainita verde", category: "verduras", unitLabel: "Por kilo", unitShort: "kg", price: 690, origin: "Huaral, Lima" },
  { name: "Choclo serrano", category: "verduras", unitLabel: "Por unidad", unitShort: "und", price: 240, origin: "Tarma" },
  { name: "Apio entero", category: "verduras", unitLabel: "Por unidad", unitShort: "und", price: 390, origin: "Lurín, Lima" },
  { name: "Poro fresco", category: "verduras", unitLabel: "Por unidad", unitShort: "und", price: 350, origin: "Lurín, Lima" },
  { name: "Acelga orgánica", category: "verduras", unitLabel: "Por atado", unitShort: "atado", price: 340, origin: "Pachacámac, Lima" },
  { name: "Rabanito fresco", category: "verduras", unitLabel: "Por atado", unitShort: "atado", price: 280, origin: "Lurín, Lima" },
  { name: "Beterraga", category: "verduras", unitLabel: "Por kilo", unitShort: "kg", price: 420, origin: "Huaral, Lima" },
  { name: "Germinado de alfalfa", category: "germinados", unitLabel: "Por envase", unitShort: "envase", price: 550, origin: "Lima", recommended: true },
  { name: "Germinado de brócoli", category: "germinados", unitLabel: "Por envase", unitShort: "envase", price: 690, origin: "Lima", promoLabel: "Nuevo" },
  { name: "Brotes de rabanito", category: "germinados", unitLabel: "Por envase", unitShort: "envase", price: 650, origin: "Lima" },
  { name: "Frijolito chino", category: "germinados", unitLabel: "Por bolsa", unitShort: "bolsa", price: 420, origin: "Lima" },
  { name: "Brotes de lenteja", category: "germinados", unitLabel: "Por envase", unitShort: "envase", price: 580, origin: "Lima" },
  { name: "Perejil crespo", category: "hierbas", unitLabel: "Por atado", unitShort: "atado", price: 220, origin: "Lurín, Lima" },
  { name: "Hierbabuena", category: "hierbas", unitLabel: "Por atado", unitShort: "atado", price: 240, origin: "Lurín, Lima" },
  { name: "Albahaca fresca", category: "hierbas", unitLabel: "Por atado", unitShort: "atado", price: 320, origin: "Pachacámac, Lima", recommended: true },
  { name: "Romero fresco", category: "hierbas", unitLabel: "Por atado", unitShort: "atado", price: 290, origin: "Pachacámac, Lima" },
  { name: "Cebolla china", category: "hierbas", unitLabel: "Por atado", unitShort: "atado", price: 250, origin: "Lurín, Lima" },
  { name: "Papa amarilla tumbay", category: "tuberculos", unitLabel: "Por kilo", unitShort: "kg", price: 590, origin: "Huánuco", sellMode: "BOTH", minGrams: 1000, unitWeightGrams: 180, frequent: true, recommended: true, promoLabel: "Precio especial", compareAt: 679 },
  { name: "Papa blanca yungay", category: "tuberculos", unitLabel: "Por kilo", unitShort: "kg", price: 340, origin: "Huánuco", sellMode: "BOTH", minGrams: 1000, unitWeightGrams: 180 },
  { name: "Camote amarillo", category: "tuberculos", unitLabel: "Por kilo", unitShort: "kg", price: 380, origin: "Cañete, Lima", sellMode: "BOTH", minGrams: 1000, unitWeightGrams: 180 },
  { name: "Yuca amarilla", category: "tuberculos", unitLabel: "Por kilo", unitShort: "kg", price: 450, origin: "Junín" },
  { name: "Kion fresco", category: "tuberculos", unitLabel: "Por kilo", unitShort: "kg", price: 950, origin: "Chanchamayo" },
]

/** Convierte un nombre en slug URL-seguro (minúsculas, sin tildes, guiones). */
export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
}

/** Traduce una fila demo al formato de creación de producto de Prisma (aplica valores por defecto). */
export function toProductInput(row: Row, index: number) {
  const sellMode = row.sellMode ?? (row.unitShort === "kg" ? "KG" : "UNIT")
  const byWeight = sellMode !== "UNIT"
  return {
    slug: slugify(row.name),
    name: row.name,
    description: row.description ?? GENERIC,
    origin: row.origin,
    imageUrl: row.image ?? null,
    sellMode,
    unitLabel: row.unitLabel,
    unitShort: row.unitShort,
    priceCents: row.price,
    compareAtPriceCents: row.compareAt ?? null,
    promoLabel: row.promoLabel ?? null,
    minGrams: byWeight ? (row.minGrams ?? 500) : 0,
    stepGrams: byWeight ? 500 : 0,
    unitWeightGrams: sellMode === "BOTH" ? (row.unitWeightGrams ?? 180) : 0,
    isAvailable: !row.soldOut,
    isRecommended: row.recommended ?? false,
    isFrequent: row.frequent ?? false,
    sortOrder: index,
  } as const
}

/** Comunicados demo que se muestran en el catálogo. */
export const ANNOUNCEMENTS = [
  { eyebrow: "Comunicado semanal", title: "Cosecha fresca de Mala y Cañete", body: "Entrega el domingo 8:00 a 12:00 h.", icon: "badge-check", tone: "primary", sortOrder: 1 },
  { eyebrow: "Precio especial", title: "Hasta 15 % en fruta de temporada", body: "Válido hasta el cierre del viernes.", icon: "tag", tone: "marfil", sortOrder: 2 },
  { eyebrow: "Envío sin costo", title: "Gratis desde S/ 149,00", body: "En los 6 distritos de cobertura.", icon: "truck", tone: "accent", sortOrder: 3 },
]

/** Textos legales demo (términos, privacidad, cancelaciones); editables luego en la base. */
export const LEGAL_DOCUMENTS = [
  {
    slug: "terminos",
    title: "Términos de compra",
    body:
      "Los pedidos semanales se registran hasta el viernes a las 24:00 (hora de Lima) y se entregan el domingo entre las 8:00 y las 12:00 en los seis distritos de cobertura. Para confirmar el pedido se requiere un adelanto del 50 % coordinado por WhatsApp. El saldo restante se calcula con el peso real al momento del armado y se paga contra entrega.\n\nNuestros productos son lavados, desinfectados y seleccionados por calidad; no son orgánicos ni certificados.\n\n[Texto demo editable. Reemplazar por la versión revisada legalmente antes de la venta general.]",
  },
  {
    slug: "privacidad",
    title: "Política de privacidad",
    body:
      "Conforme a la Ley N.° 29733 de Protección de Datos Personales, utilizamos tu nombre, correo, teléfono y dirección únicamente para gestionar tus pedidos semanales y entregas a domicilio.\n\nPuedes ver, corregir o solicitar la eliminación de tus datos personales en cualquier momento desde tu perfil o escribiéndonos por WhatsApp.\n\n[Texto demo editable. Reemplazar por la versión revisada legalmente antes de la venta general.]",
  },
  {
    slug: "cancelaciones",
    title: "Política de cancelaciones",
    body:
      "Si cancelas antes del cierre del viernes a las 24:00, puedes elegir entre devolución completa del adelanto o crédito a favor para tu siguiente pedido.\n\nDespués del cierre del viernes, la mercadería ya fue adquirida en mercado mayorista, por lo que el adelanto no se devuelve salvo que no podamos realizar la entrega.\n\n[Texto demo editable. Reemplazar por la versión revisada legalmente antes de la venta general.]",
  },
]
