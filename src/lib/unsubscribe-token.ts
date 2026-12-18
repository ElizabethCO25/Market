/**
 * Token firmado para el enlace "dejar de recibir correos". Identifica el perfil sin sesión
 * y no vence (un enlace de baja debe funcionar siempre). Firma: HMAC-SHA256 con
 * EMAIL_UNSUBSCRIBE_SECRET y separación de dominio "baja-correos".
 */
import { createHmac, timingSafeEqual } from "node:crypto"

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function signature(profileId: string, secret: string): string {
  return createHmac("sha256", secret).update(`baja-correos:${profileId.toLowerCase()}`).digest("base64url").slice(0, 32)
}

/** Crea el token `<perfil>.<firma>`. */
export function createUnsubscribeToken(profileId: string, secret: string): string {
  if (!secret) throw new Error("Falta el secreto de baja de correos.")
  return `${profileId.toLowerCase()}.${signature(profileId, secret)}`
}

/** Devuelve el id del perfil si la firma es válida; si no, null. */
export function verifyUnsubscribeToken(token: string, secret: string): string | null {
  if (!secret || typeof token !== "string" || token.length > 100) return null
  const [id, sig] = token.split(".")
  if (!id || !sig || !UUID.test(id)) return null
  const expected = Buffer.from(signature(id, secret))
  const given = Buffer.from(sig)
  return expected.length === given.length && timingSafeEqual(expected, given) ? id.toLowerCase() : null
}
