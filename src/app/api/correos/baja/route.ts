import { getDb, isDemoMode } from "@/server/db"
import { profileIdFromToken } from "@/server/unsubscribe"

/**
 * Baja en un clic (RFC 8058): Gmail y Outlook envían POST a la URL de la cabecera
 * List-Unsubscribe con el cuerpo "List-Unsubscribe=One-Click". Solo POST: un GET de un
 * escáner de enlaces nunca da de baja a nadie.
 */
export async function POST(request: Request) {
  const token = new URL(request.url).searchParams.get("t") ?? ""
  const profileId = profileIdFromToken(token)
  if (!profileId) return Response.json({ error: "Enlace no válido" }, { status: 400 })
  if (isDemoMode) return Response.json({ error: "Sin base de datos" }, { status: 503 })
  await getDb().profile.updateMany({ where: { id: profileId, emailOptOutAt: null }, data: { emailOptOutAt: new Date() } })
  return Response.json({ ok: true })
}
