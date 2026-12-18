"use server"

/**
 * Baja y alta de correos de beneficios y novedades desde el enlace del correo (sin sesión).
 * El token firmado identifica el perfil; ver src/lib/unsubscribe-token.ts.
 */

import type { ActionResult } from "@/features/types"
import { getDb } from "../db"
import { rateLimit } from "../rate-limit"
import { profileIdFromToken } from "../unsubscribe"
import { fail, ok, run } from "./run"

/** `optOut: true` da de baja; `false` vuelve a suscribir. Idempotente. */
export async function setEmailOptOutAction(token: string, optOut: boolean): Promise<ActionResult<{ optedOut: boolean }>> {
  return run(async () => {
    const { headers } = await import("next/headers")
    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local"
    if (!rateLimit(`email-optout:${ip}`, 20, 10 * 60_000)) return fail("Demasiados intentos. Prueba más tarde.", "RATE_LIMIT")
    const profileId = profileIdFromToken(String(token ?? ""))
    if (!profileId) return fail("El enlace no es válido. Escríbenos y te damos de baja manualmente.", "INVALID")
    const updated = await getDb().profile.updateMany({
      where: { id: profileId },
      data: { emailOptOutAt: optOut ? new Date() : null },
    })
    if (updated.count === 0) return fail("No encontramos la cuenta de este enlace.", "NOT_FOUND")
    return ok({ optedOut: optOut })
  })
}
