/**
 * Eventos de producto para GA4 (la integración completa llega en el bloque 3).
 * No se envía PII: solo IDs internos y cantidades.
 */
export type AnalyticsEvent =
  | "view_catalog"
  | "search_product"
  | "view_product"
  | "add_to_cart"
  | "view_cart"
  | "begin_checkout"
  | "order_created"
  | "whatsapp_opened"
  | "advance_confirmed"
  | "order_delivered"
  | "login"
  | "sign_up"
  | "incident_reported"
  | "repeat_order"
  | "complaint_submitted"

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

export function track(event: AnalyticsEvent, params: Record<string, string | number | boolean> = {}) {
  if (typeof window === "undefined") return
  window.gtag?.("event", event, params)
}
