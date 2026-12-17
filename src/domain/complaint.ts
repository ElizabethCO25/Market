import { limaParts } from "./schedule"

/** Plazo de respuesta del Libro de Reclamaciones (días calendario, según el diseño validado). */
export const COMPLAINT_RESPONSE_DAYS = 30

/** LR-2026-004: año (Lima) + correlativo anual. */
export function formatSheetNumber(date: Date, sequence: number): string {
  return `LR-${limaParts(date).year}-${String(sequence).padStart(3, "0")}`
}

/** Clave del contador anual de hojas de reclamación (p. ej. `LR2026`). */
export function complaintCounterKey(date: Date): string {
  return `LR${limaParts(date).year}`
}

/** Fecha límite de respuesta: registro + 30 días calendario. */
export function complaintDueDate(createdAt: Date): Date {
  return new Date(createdAt.getTime() + COMPLAINT_RESPONSE_DAYS * 24 * 60 * 60 * 1000)
}
