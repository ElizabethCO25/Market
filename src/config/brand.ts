/**
 * Marca configurable. "Market" es un nombre provisional: cambiarlo solo requiere
 * modificar las variables de entorno NEXT_PUBLIC_BRAND_* (ver .env.example).
 */
export const brand = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || "Market",
  tagline: process.env.NEXT_PUBLIC_BRAND_TAGLINE || "Comer bien. Vivir mejor.",
  description:
    "Frutas y verduras seleccionadas cada semana en 6 distritos de Lima.",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "51999000111",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hola@market.pe",
  /** Datos del proveedor para el Libro de Reclamaciones (demo, editables por entorno). */
  legalName: process.env.NEXT_PUBLIC_LEGAL_NAME || "Market Alimentos S.A.C.",
  ruc: process.env.NEXT_PUBLIC_LEGAL_RUC || "20600000001",
  legalAddress: process.env.NEXT_PUBLIC_LEGAL_ADDRESS || "Av. Pardo y Aliaga 640, San Isidro, Lima",
} as const

/** Formatea un número internacional peruano para mostrarlo: 51999000111 → +51 999 000 111. */
export function formatPhone(number: string): string {
  // 51999000111 → +51 999 000 111
  const m = number.match(/^(\d{2})(\d{3})(\d{3})(\d{3})$/)
  return m ? `+${m[1]} ${m[2]} ${m[3]} ${m[4]}` : `+${number}`
}

/** Enlace `wa.me` al WhatsApp del negocio, con mensaje prearmado opcional. */
export function whatsappUrl(message?: string): string {
  const base = `https://wa.me/${brand.whatsappNumber}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

/** Compartir por WhatsApp eligiendo el contacto (sin número destino). */
export function whatsappShareUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`
}

/** Enlace de WhatsApp hacia un cliente (celular peruano de 9 dígitos). */
export function customerWhatsappUrl(phone: string, message?: string): string {
  const digits = phone.replace(/\D/g, "")
  const number = digits.length === 9 ? `51${digits}` : digits
  return `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ""}`
}
