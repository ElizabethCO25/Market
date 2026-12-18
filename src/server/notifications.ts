/**
 * Correos transaccionales de la app (Resend). Cada función arma la plantilla de src/emails y la
 * envía. `sendEmail` nunca lanza: un fallo de correo no debe revertir un pedido ni una resolución.
 *
 * Baja de correos (Ley 28493 y Código del Consumidor, art. 58):
 *  - Correos de "beneficios" (bienvenida, saldo por referidos) no se envían si el perfil tiene
 *    `emailOptOutAt`.
 *  - Avisos de "servicio" (pedido registrado, incidencia resuelta) se envían siempre, con el enlace
 *    para darse de baja de beneficios.
 *  - Todos llevan List-Unsubscribe (enlace de un clic + mailto) cuando hay EMAIL_UNSUBSCRIBE_SECRET.
 */

import "server-only"
import { brand } from "@/config/brand"
import type { StoreSettings } from "@/domain/settings"
import type { IncidentDecision, RenderedEmail } from "@/emails/templates"
import { beneficioReferido, bienvenida, incidenciaResuelta, pedidoRegistrado, type OrderEmailInput } from "@/emails/templates"
import { sendEmail } from "./email"
import { unsubscribeLinks } from "./unsubscribe"

interface Recipient {
  id: string
  email: string
  emailOptOutAt?: Date | null
}

function listUnsubscribeHeaders(oneClick: string | null): Record<string, string> {
  const mailto = `<mailto:${brand.email}?subject=BAJA>`
  return oneClick
    ? { "List-Unsubscribe": `<${oneClick}>, ${mailto}`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" }
    : { "List-Unsubscribe": mailto }
}

async function deliver(to: Recipient, mail: RenderedEmail, oneClick: string | null) {
  if (!to.email) return
  await sendEmail({ to: to.email, subject: mail.subject, html: mail.html, text: mail.text, headers: listUnsubscribeHeaders(oneClick) })
}

export async function notifyWelcome(to: Recipient & { referralCode: string | null }, settings: StoreSettings) {
  if (to.emailOptOutAt) return
  const links = unsubscribeLinks(to.id)
  await deliver(to, bienvenida({ referralCode: to.referralCode, unsubscribeUrl: links?.page, settings }), links?.oneClick ?? null)
}

export async function notifyOrderPlaced(to: Recipient, input: OrderEmailInput) {
  const links = unsubscribeLinks(to.id)
  await deliver(to, pedidoRegistrado({ ...input, unsubscribeUrl: links?.page }), links?.oneClick ?? null)
}

export async function notifyReferralReward(to: Recipient, rewardCents: number) {
  if (to.emailOptOutAt) return
  const links = unsubscribeLinks(to.id)
  await deliver(to, beneficioReferido({ rewardCents, unsubscribeUrl: links?.page }), links?.oneClick ?? null)
}

export async function notifyIncidentResolved(
  to: Recipient,
  input: { incidentNumber: number; orderCode: string; decision: IncidentDecision; amountCents: number; note: string | null },
) {
  const links = unsubscribeLinks(to.id)
  await deliver(to, incidenciaResuelta({ ...input, unsubscribeUrl: links?.page }), links?.oneClick ?? null)
}
