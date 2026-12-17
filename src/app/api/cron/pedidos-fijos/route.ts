import { timingSafeEqual } from "node:crypto"
import { generateStandingOrders } from "@/server/admin/standing"
import { isDemoMode } from "@/server/db"

/**
 * Cron de Vercel (sábado 00:05 hora de Lima, ver vercel.json): genera los pedidos de los
 * pedidos fijos activos para la entrega del domingo. Protegido con CRON_SECRET.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  const auth = request.headers.get("authorization") ?? ""
  const expected = `Bearer ${secret}`
  if (!secret || auth.length !== expected.length || !timingSafeEqual(Buffer.from(auth), Buffer.from(expected))) {
    return Response.json({ error: "No autorizado" }, { status: 401 })
  }
  if (isDemoMode) return Response.json({ error: "Sin base de datos" }, { status: 503 })
  const result = await generateStandingOrders(new Date(), null)
  console.info("[cron] pedidos fijos", { entrega: result.deliveryDate, creados: result.created.length, omitidos: result.skipped.length })
  return Response.json(result)
}
