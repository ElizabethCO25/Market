/**
 * Estados del pedido, sus etiquetas visibles y las transiciones permitidas.
 * Flujo: RECIBIDO → ADELANTO_CONFIRMADO → EN_PREPARACION → EN_CAMINO → ENTREGADO; CANCELADO desde cualquier estado no final.
 */

/** Estados del pedido en el orden del flujo. */
export const ORDER_STATUSES = [
  "RECIBIDO",
  "ADELANTO_CONFIRMADO",
  "EN_PREPARACION",
  "EN_CAMINO",
  "ENTREGADO",
  "CANCELADO",
] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]

/** Etiquetas visibles de cada estado. */
export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  RECIBIDO: "Recepcionado",
  ADELANTO_CONFIRMADO: "Adelanto confirmado",
  EN_PREPARACION: "En preparación",
  EN_CAMINO: "En ruta",
  ENTREGADO: "Entregado",
  CANCELADO: "Cancelado",
}

const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  RECIBIDO: ["ADELANTO_CONFIRMADO", "CANCELADO"],
  ADELANTO_CONFIRMADO: ["EN_PREPARACION", "CANCELADO"],
  EN_PREPARACION: ["EN_CAMINO", "CANCELADO"],
  EN_CAMINO: ["ENTREGADO", "CANCELADO"],
  ENTREGADO: [],
  CANCELADO: [],
}

/** Indica si se permite pasar de un estado a otro (solo el siguiente del flujo o la cancelación). */
export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return TRANSITIONS[from].includes(to)
}

/** Estados que ya no cambian (entregado o cancelado). */
export function isFinal(status: OrderStatus): boolean {
  return TRANSITIONS[status].length === 0
}
