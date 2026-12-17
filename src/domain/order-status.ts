export const ORDER_STATUSES = [
  "RECIBIDO",
  "ADELANTO_CONFIRMADO",
  "EN_PREPARACION",
  "EN_CAMINO",
  "ENTREGADO",
  "CANCELADO",
] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]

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

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return TRANSITIONS[from].includes(to)
}

export function isFinal(status: OrderStatus): boolean {
  return TRANSITIONS[status].length === 0
}
