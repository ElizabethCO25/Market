/** Enlaces de baja de correos para el servidor (lee EMAIL_UNSUBSCRIBE_SECRET). */
import "server-only"
import { brand } from "@/config/brand"
import { createUnsubscribeToken, verifyUnsubscribeToken } from "@/lib/unsubscribe-token"

const secret = () => process.env.EMAIL_UNSUBSCRIBE_SECRET ?? ""

/** Enlace de la página de baja, o null si no hay secreto (el correo ofrece entonces la baja por respuesta). */
export function unsubscribeLinks(profileId: string): { page: string; oneClick: string } | null {
  if (!secret()) return null
  const token = createUnsubscribeToken(profileId, secret())
  const base = brand.siteUrl.replace(/\/$/, "")
  return {
    page: `${base}/correos/baja?t=${encodeURIComponent(token)}`,
    oneClick: `${base}/api/correos/baja?t=${encodeURIComponent(token)}`,
  }
}

export function profileIdFromToken(token: string): string | null {
  return verifyUnsubscribeToken(token, secret())
}
