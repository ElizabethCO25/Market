/**
 * Catálogo real de Market (diciembre 2026), cargado desde el listado y las fotos de Elizabeth.
 * Precios en céntimos. Presentación: ver src/domain/presentation.ts.
 *  - kilo: precio por kg, mínimo `min` gramos.
 *  - peso-o-unidad: precio por kg; la unidad se estima con `weight` gramos.
 *  - unidad / atado: precio por pieza o atado; `weight` es el peso aproximado.
 *  - paquete: envase de `weight` gramos con precio fijo.
 * `photo`: archivo original de la carpeta ProductosMarket (se convierte a public/products/<slug>.png, sin fondo; ver scripts/fotos).
 * Generar el SQL de carga: npx tsx scripts/catalog-sql.ts > /tmp/catalogo.sql
 */
import { getPresentation, type PresentationId } from "../../src/domain/presentation"

export interface CatalogItem {
  slug: string
  name: string
  category: "frutas" | "verduras" | "germinados" | "hierbas" | "tuberculos"
  presentation: PresentationId
  price: number
  /** Mínimo y paso en gramos (solo kilo / peso-o-unidad). */
  min?: 250 | 500 | 1000
  /** Gramos por unidad, atado o paquete. */
  weight?: number
  description: string
  photo: string | null
}

export const CATALOG: CatalogItem[] = [
  // Frutas
  { slug: "platano-de-seda", name: "Plátano de seda", category: "frutas", presentation: "peso-o-unidad", price: 359, min: 500, weight: 150, description: "Plátano dulce y suave, ideal para el desayuno y los batidos.", photo: "platano.jpg" },
  { slug: "palta-hass", name: "Palta Hass", category: "frutas", presentation: "peso-o-unidad", price: 999, min: 500, weight: 220, description: "Palta cremosa de cáscara rugosa, lista para madurar en casa.", photo: "Hass Avocados.jpg" },
  { slug: "palta-fuerte", name: "Palta Fuerte", category: "frutas", presentation: "peso-o-unidad", price: 999, min: 500, weight: 300, description: "Palta de cáscara lisa y pulpa suave, perfecta para ensaladas.", photo: "Fuerte Avocados.jpg" },
  { slug: "manzana-roja", name: "Manzana roja", category: "frutas", presentation: "peso-o-unidad", price: 899, min: 500, weight: 180, description: "Manzana crocante y jugosa para la lonchera o el postre.", photo: "Fruto-Manzana roja.jpg" },
  { slug: "naranja-para-jugo", name: "Naranja para jugo", category: "frutas", presentation: "kilo", price: 399, min: 1000, description: "Naranja jugosa seleccionada para jugos frescos.", photo: "naranja jugo.png" },
  { slug: "naranja-de-mesa", name: "Naranja de mesa", category: "frutas", presentation: "peso-o-unidad", price: 899, min: 500, weight: 220, description: "Naranja dulce y fácil de pelar, para comer en gajos.", photo: "naranja de mesa.jpg" },
  { slug: "mandarina-sin-pepa", name: "Mandarina sin pepa", category: "frutas", presentation: "peso-o-unidad", price: 530, min: 500, weight: 120, description: "Mandarina dulce, sin pepas y fácil de pelar.", photo: null },
  { slug: "limon", name: "Limón", category: "frutas", presentation: "kilo", price: 490, min: 500, description: "Limón ácido y jugoso para ceviches, limonadas y aderezos.", photo: "limon.jpg" },
  { slug: "pina-golden", name: "Piña golden", category: "frutas", presentation: "unidad", price: 999, weight: 1500, description: "Piña dulce y aromática, de pulpa dorada.", photo: "Pineapple.jpg" },
  { slug: "papaya", name: "Papaya", category: "frutas", presentation: "peso-o-unidad", price: 650, min: 1000, weight: 1500, description: "Papaya dulce y suave, rica en fibra.", photo: "papaya.jpg" },
  { slug: "mango-edward", name: "Mango Edward", category: "frutas", presentation: "peso-o-unidad", price: 899, min: 500, weight: 450, description: "Mango de pulpa jugosa y sin hilos, muy dulce.", photo: "How to Cut a Mango.jpg" },
  { slug: "sandia", name: "Sandía", category: "frutas", presentation: "peso-o-unidad", price: 319, min: 1000, weight: 4000, description: "Sandía refrescante y jugosa para el verano.", photo: "sandia.jpg" },
  { slug: "uva-verde-sin-pepa", name: "Uva verde sin pepa", category: "frutas", presentation: "kilo", price: 1699, min: 500, description: "Uva verde crocante y dulce, sin pepas.", photo: "uva verde.jpg" },
  { slug: "uva-borgona", name: "Uva borgoña", category: "frutas", presentation: "kilo", price: 748, min: 500, description: "Uva borgoña aromática, de sabor intenso.", photo: "uva corgoña.jpg" },
  { slug: "arandano-500-g", name: "Arándano (500 g)", category: "frutas", presentation: "paquete", price: 1400, weight: 500, description: "Arándanos frescos en envase de 500 g.", photo: "arandanos.jpg" },
  { slug: "fresa-600-g", name: "Fresa (600 g)", category: "frutas", presentation: "paquete", price: 1799, weight: 600, description: "Fresas seleccionadas en envase de 600 g.", photo: "fresas.jpg" },
  { slug: "pera", name: "Pera", category: "frutas", presentation: "peso-o-unidad", price: 749, min: 500, weight: 180, description: "Pera jugosa y dulce, de textura suave.", photo: "Green Pear_.jpg" },
  { slug: "maracuya", name: "Maracuyá", category: "frutas", presentation: "kilo", price: 899, min: 500, description: "Maracuyá aromático para jugos, postres y cocteles.", photo: "Maracuyá.jpg" },
  { slug: "granada", name: "Granada", category: "frutas", presentation: "peso-o-unidad", price: 799, min: 500, weight: 350, description: "Granada de granos rojos y jugosos.", photo: "granada.jpg" },
  { slug: "granadilla", name: "Granadilla", category: "frutas", presentation: "unidad", price: 159, weight: 100, description: "Granadilla dulce y perfumada, por unidad.", photo: "Granadilla, 1 Stk_.jpg" },
  // Tubérculos
  { slug: "papa-blanca-yungay", name: "Papa blanca yungay", category: "tuberculos", presentation: "kilo", price: 399, min: 1000, description: "Papa harinosa para sancochar, freír o hacer puré.", photo: "papa blanca.jpg" },
  { slug: "papa-canchan", name: "Papa canchán", category: "tuberculos", presentation: "kilo", price: 1099, min: 1000, description: "Papa de piel rosada, ideal para papas fritas.", photo: "papa canchan.jpg" },
  { slug: "papa-huayro", name: "Papa huayro", category: "tuberculos", presentation: "kilo", price: 940, min: 1000, description: "Papa harinosa de sabor intenso, ideal para guisos.", photo: "papa huayro.jpg" },
  { slug: "papa-amarilla", name: "Papa amarilla", category: "tuberculos", presentation: "kilo", price: 740, min: 1000, description: "Papa amarilla cremosa para causa y puré.", photo: "papa amarilla tumbay.jpg" },
  { slug: "papa-peruana", name: "Papa peruana", category: "tuberculos", presentation: "kilo", price: 899, min: 1000, description: "Papa peruana versátil para el día a día.", photo: "papa peruana.jpg" },
  { slug: "papa-nativa", name: "Papa nativa", category: "tuberculos", presentation: "kilo", price: 999, min: 500, description: "Mezcla de papas nativas de colores y sabores andinos.", photo: "papa nativa.jpg" },
  { slug: "camote-amarillo", name: "Camote amarillo", category: "tuberculos", presentation: "kilo", price: 340, min: 1000, description: "Camote dulce para acompañar el ceviche o hornear.", photo: "camote amarilloo.jpg" },
  { slug: "camote-morado", name: "Camote morado", category: "tuberculos", presentation: "kilo", price: 380, min: 1000, description: "Camote morado dulce, ideal sancochado o al horno.", photo: "Camote morado.jpg" },
  // Verduras
  { slug: "cebolla-roja", name: "Cebolla roja", category: "verduras", presentation: "kilo", price: 499, min: 500, description: "Cebolla roja para sarsas, ceviches y aderezos.", photo: "cebolla morada.jpg" },
  { slug: "cebolla-blanca", name: "Cebolla blanca", category: "verduras", presentation: "kilo", price: 599, min: 500, description: "Cebolla blanca de sabor suave.", photo: "cebolla blanca.jpg" },
  { slug: "ajo", name: "Ajo", category: "verduras", presentation: "kilo", price: 2079, min: 250, description: "Ajo aromático para el aderezo de cada día.", photo: "ajo.jpg" },
  { slug: "tomate-250-g", name: "Tomate (250 g)", category: "verduras", presentation: "paquete", price: 669, weight: 250, description: "Tomates seleccionados en presentación de 250 g.", photo: "tomate.jpg" },
  { slug: "esparrago", name: "Espárrago", category: "verduras", presentation: "kilo", price: 850, min: 500, description: "Espárrago verde tierno para saltear o hacer a la plancha.", photo: "esparrago.jpg" },
  { slug: "berros-120-g", name: "Berros (120 g)", category: "verduras", presentation: "paquete", price: 1050, weight: 120, description: "Berros frescos y picantes en bolsa de 120 g.", photo: null },
  { slug: "zanahoria", name: "Zanahoria", category: "verduras", presentation: "kilo", price: 999, min: 500, description: "Zanahoria dulce y crocante.", photo: "zanahoria.jpg" },
  { slug: "pepino", name: "Pepino", category: "verduras", presentation: "peso-o-unidad", price: 750, min: 500, weight: 300, description: "Pepino fresco para ensaladas y aguas saborizadas.", photo: "pepino.jpg" },
  { slug: "zapallo", name: "Zapallo", category: "verduras", presentation: "kilo", price: 629, min: 500, description: "Zapallo macre para locros, sopas y purés.", photo: "zapallo.jpg" },
  { slug: "zapallo-italiano", name: "Zapallo italiano", category: "verduras", presentation: "kilo", price: 289, min: 500, description: "Zapallito italiano tierno para saltear o rellenar.", photo: "zapallo italiano.jpg" },
  { slug: "vainita", name: "Vainita", category: "verduras", presentation: "kilo", price: 1379, min: 500, description: "Vainita verde y tierna.", photo: "vainita.jpg" },
  { slug: "arveja-verde", name: "Arveja verde", category: "verduras", presentation: "kilo", price: 1679, min: 500, description: "Arveja verde fresca en vaina.", photo: "arveja verde.jpg" },
  { slug: "haba", name: "Haba", category: "verduras", presentation: "kilo", price: 799, min: 500, description: "Haba fresca para guisos y sancochados.", photo: "Haba.jpg" },
  { slug: "choclo", name: "Choclo", category: "verduras", presentation: "unidad", price: 430, weight: 350, description: "Choclo de grano grande y tierno.", photo: "Choclo_.jpg" },
  { slug: "pimiento-rojo", name: "Pimiento rojo", category: "verduras", presentation: "peso-o-unidad", price: 1679, min: 500, weight: 200, description: "Pimiento rojo carnoso y dulce.", photo: "pimiento rojo.jpg" },
  { slug: "pimiento-verde", name: "Pimiento verde", category: "verduras", presentation: "peso-o-unidad", price: 990, min: 500, weight: 200, description: "Pimiento verde para saltados y guisos.", photo: "pimiento verde.jpg" },
  { slug: "aji-amarillo", name: "Ají amarillo", category: "verduras", presentation: "kilo", price: 2049, min: 250, description: "Ají amarillo fresco, base de la cocina peruana.", photo: "aji amarillo.jpg" },
  { slug: "beterraga", name: "Beterraga", category: "verduras", presentation: "atado", price: 689, weight: 800, description: "Atado de beterragas frescas.", photo: "beterraga.jpg" },
  { slug: "brocoli", name: "Brócoli", category: "verduras", presentation: "kilo", price: 1149, min: 500, description: "Brócoli verde intenso, firme y fresco.", photo: "brocoli.jpg" },
  { slug: "coliflor", name: "Coliflor", category: "verduras", presentation: "unidad", price: 899, weight: 800, description: "Coliflor blanca y compacta, por unidad.", photo: "Coliflor.jpg" },
  { slug: "col", name: "Col", category: "verduras", presentation: "unidad", price: 429, weight: 1500, description: "Col verde crocante, por unidad.", photo: "Col verde.jpg" },
  { slug: "col-morada", name: "Col morada", category: "verduras", presentation: "unidad", price: 639, weight: 1200, description: "Col morada para ensaladas coloridas, por unidad.", photo: "Col Morado.jpg" },
  { slug: "lechuga-americana", name: "Lechuga americana", category: "verduras", presentation: "unidad", price: 670, weight: 500, description: "Lechuga americana crocante, por unidad.", photo: "Lettuce (lechuga).jpg" },
  { slug: "espinaca", name: "Espinaca", category: "verduras", presentation: "kilo", price: 999, min: 500, description: "Espinaca fresca de hojas verdes.", photo: "espinaca.jpg" },
  { slug: "espinaca-bebe-150-g", name: "Espinaca bebé (150 g)", category: "verduras", presentation: "paquete", price: 740, weight: 150, description: "Hojas tiernas de espinaca bebé, listas para ensalada.", photo: "espinaca bebe.jpg" },
  { slug: "acelga", name: "Acelga", category: "verduras", presentation: "atado", price: 259, weight: 400, description: "Atado de acelga fresca.", photo: "Acelgas.jpg" },
  { slug: "alcachofa", name: "Alcachofa", category: "verduras", presentation: "unidad", price: 549, weight: 250, description: "Alcachofa fresca, por unidad.", photo: "alcachofa.jpg" },
  { slug: "apio", name: "Apio", category: "verduras", presentation: "atado", price: 670, weight: 500, description: "Atado de apio fresco para jugos y sopas.", photo: "apio.jpg" },
  { slug: "berenjena", name: "Berenjena", category: "verduras", presentation: "unidad", price: 399, weight: 300, description: "Berenjena firme y brillante, por unidad.", photo: "berenjena.jpg" },
  // Germinados
  { slug: "germinado-de-arugula-100-g", name: "Germinado de arúgula (100 g)", category: "germinados", presentation: "paquete", price: 1550, weight: 100, description: "Germinado de arúgula de sabor picante, envase de 100 g.", photo: "arugula.jpg" },
  { slug: "germinado-de-alfalfa-100-g", name: "Germinado de alfalfa (100 g)", category: "germinados", presentation: "paquete", price: 1550, weight: 100, description: "Germinado de alfalfa suave y crocante, envase de 100 g.", photo: "alfa alfa.jpg" },
  { slug: "mix-de-germinados-100-g", name: "Mix de germinados (100 g)", category: "germinados", presentation: "paquete", price: 1550, weight: 100, description: "Mezcla de germinados frescos, envase de 100 g.", photo: "mix germiandos.jpeg" },
  // Hierbas
  { slug: "culantro", name: "Culantro", category: "hierbas", presentation: "atado", price: 239, weight: 100, description: "Atado de culantro fresco y aromático.", photo: "🌿 Cilantro.jpg" },
  { slug: "perejil", name: "Perejil", category: "hierbas", presentation: "atado", price: 129, weight: 100, description: "Atado de perejil fresco.", photo: "Perejil.jpg" },
  { slug: "hierbabuena", name: "Hierbabuena", category: "hierbas", presentation: "atado", price: 99, weight: 80, description: "Atado de hierbabuena para infusiones y sopas.", photo: "hierbabuena.jpg" },
  { slug: "cebolla-china", name: "Cebolla china", category: "hierbas", presentation: "atado", price: 599, weight: 200, description: "Atado de cebolla china para chaufa y sopas.", photo: "cebolla china.jpg" },
]

/** Campos normalizados de un producto del catálogo (los usan el SQL de carga y la vista previa sin base de datos). */
export function catalogRow(item: CatalogItem, index: number) {
  const p = getPresentation(item.presentation)
  const minGrams = item.min ?? 500
  const unitWeightGrams = p.sellMode === "KG" ? 0 : (item.weight ?? 0)
  if (p.sellMode !== "KG" && unitWeightGrams <= 0) throw new Error(`Falta el peso de ${item.slug}`)
  return {
    slug: item.slug,
    name: item.name,
    description: item.description,
    categorySlug: item.category,
    imageUrl: item.photo ? `/products/${item.slug}.png` : null,
    sellMode: p.sellMode,
    unitLabel: p.unitLabel(unitWeightGrams),
    unitShort: p.unitShort,
    priceCents: item.price,
    minGrams,
    stepGrams: minGrams === 1000 ? 500 : minGrams,
    unitWeightGrams,
    sortOrder: index + 1,
  }
}
