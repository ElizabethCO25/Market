import "server-only"
import type { ActionResult } from "@/features/types"
import { isDemoMode } from "../db"
import { AuthError } from "../viewer"

/** Ejecuta una acción y convierte errores esperados en mensajes para la interfaz. */
export async function run<T>(fn: () => Promise<ActionResult<T>>): Promise<ActionResult<T>> {
  if (isDemoMode) return { ok: false, error: "El servidor no tiene base de datos configurada.", code: "NO_DB" }
  try {
    return await fn()
  } catch (error) {
    if (error instanceof AuthError) return { ok: false, error: error.message, code: "AUTH" }
    console.error("[accion]", error)
    return { ok: false, error: "No pudimos completar la operación. Inténtalo de nuevo en unos segundos." }
  }
}

/** Resultado exitoso de una Server Action. */
export const ok = <T>(data: T): ActionResult<T> => ({ ok: true, data })
/** Resultado fallido con mensaje para el usuario y código opcional. */
export const fail = <T = never>(error: string, code?: string): ActionResult<T> => ({ ok: false, error, code })
