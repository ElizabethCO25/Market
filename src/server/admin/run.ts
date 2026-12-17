import "server-only"
import type { ActionResult } from "@/features/types"
import type { Prisma } from "@/generated/prisma/client"
import { isDemoMode } from "../db"
import { rateLimit } from "../rate-limit"
import { requireStaff, StaffAuthError, type Staff, type StaffRole } from "../staff"

/**
 * Ejecuta una acción del panel: exige rol (y MFA para administración), limita la frecuencia
 * por persona y convierte errores esperados en mensajes para la interfaz.
 */
export async function adminRun<T>(min: StaffRole, fn: (staff: Staff) => Promise<ActionResult<T>>): Promise<ActionResult<T>> {
  if (isDemoMode) return { ok: false, error: "El panel necesita la base de datos configurada.", code: "NO_DB" }
  try {
    const staff = await requireStaff(min)
    if (!rateLimit(`panel:${staff.id}`, 120, 60_000)) {
      return { ok: false, error: "Demasiadas acciones seguidas. Espera un momento.", code: "RATE_LIMIT" }
    }
    return await fn(staff)
  } catch (error) {
    if (error instanceof StaffAuthError) return { ok: false, error: error.message, code: "AUTH" }
    if (error instanceof AdminError) return { ok: false, error: error.message, code: error.code }
    console.error("[panel]", error instanceof Error ? error.message : error)
    return { ok: false, error: "No pudimos completar la operación. Inténtalo de nuevo." }
  }
}

/** Error de negocio con mensaje visible (se lanza dentro de transacciones para revertirlas). */
export class AdminError extends Error {
  constructor(
    message: string,
    public code?: string,
  ) {
    super(message)
  }
}

type Tx = Prisma.TransactionClient

/** Registro de auditoría: precios, estados, pagos, configuración, personal y respuestas. */
export function audit(
  tx: Tx,
  staff: Staff,
  action: string,
  entity: string,
  entityId: string | null,
  before: Prisma.InputJsonValue | null,
  after: Prisma.InputJsonValue | null,
) {
  return tx.auditLog.create({
    data: {
      actorId: staff.id,
      action,
      entity,
      entityId,
      before: before ?? undefined,
      after: after ?? undefined,
    },
  })
}
