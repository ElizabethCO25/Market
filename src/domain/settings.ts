import type { Cents } from "./money"

/**
 * Configuración operativa. Valores por defecto del MVP; la fuente real es la tabla
 * `configuracion` (editable desde el panel en el bloque 3).
 */
export interface District {
  slug: string
  name: string
  inZone: boolean
}

export interface StoreSettings {
  minOrderCents: Cents
  deliveryFeeCents: Cents
  freeShippingThresholdCents: Cents
  outOfZoneFeeCents: Cents
  advancePercent: number
  /** 0 = domingo … 6 = sábado (hora de Lima). */
  cutoffWeekday: number
  /** 0–24. 24 equivale a las 00:00 del día siguiente. */
  cutoffHour: number
  deliveryWeekday: number
  deliveryWindow: string
  /** Días y horas de atención por WhatsApp (texto visible). */
  supportHours: string
  districts: District[]
  /** Foto de fondo de las pantallas de acceso (tienda y panel). null = foto por defecto. */
  loginImageUrl: string | null
}

/** Foto de fondo por defecto de las pantallas de acceso. */
export const DEFAULT_LOGIN_IMAGE = "/brand/login-fondo.webp"

/** Distritos con cobertura regular (tarifa normal y envío gratis). */
export const IN_ZONE_DISTRICTS: District[] = [
  { slug: "jesus-maria", name: "Jesús María", inZone: true },
  { slug: "san-isidro", name: "San Isidro", inZone: true },
  { slug: "magdalena-del-mar", name: "Magdalena del Mar", inZone: true },
  { slug: "miraflores", name: "Miraflores", inZone: true },
  { slug: "lince", name: "Lince", inZone: true },
  { slug: "san-borja", name: "San Borja", inZone: true },
]

/** Opción "otro distrito": tarifa fuera de zona y cobertura a confirmar por WhatsApp. */
export const OUT_OF_ZONE: District = {
  slug: "fuera-de-zona",
  name: "Otro distrito (fuera de zona)",
  inZone: false,
}

/** Valores iniciales de la configuración (se guardan en la tabla `configuracion`, clave `store`). */
export const DEFAULT_SETTINGS: StoreSettings = {
  minOrderCents: 4900,
  deliveryFeeCents: 790,
  freeShippingThresholdCents: 14900,
  outOfZoneFeeCents: 1500,
  advancePercent: 50,
  cutoffWeekday: 5,
  cutoffHour: 24,
  deliveryWeekday: 0,
  deliveryWindow: "08:00–12:00",
  supportHours: "Lunes a sábado · 8:00 a 20:00 h",
  districts: [...IN_ZONE_DISTRICTS, OUT_OF_ZONE],
  loginImageUrl: null,
}
