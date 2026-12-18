/**
 * Correos transaccionales de la app (Resend). Cada función arma la plantilla de src/emails y la
 * envía. `sendEmail` nunca lanza: un fallo de correo no debe revertir un pedido ni una resolución.
 */

import "server-only"
import type { IncidentDecision } from "@/emails/templates"
import { beneficioReferido, bienvenida, incidenciaResuelta, pedidoRegistrado, type OrderEmailInput } from "@/emails/templates"
import { sendEmail } from "./email"

export async function notifyWelcome(to: string, referralCode: string | null, settings: Parameters<typeof bienvenida>[0]["settings"]) {
  const mail = bienvenida({ referralCode, settings })
  await sendEmail({ to, subject: mail.subject, html: mail.html, text: mail.text })
}

export async function notifyOrderPlaced(to: string, input: OrderEmailInput) {
  const mail = pedidoRegistrado(input)
  await sendEmail({ to, subject: mail.subject, html: mail.html, text: mail.text })
}

export async function notifyReferralReward(to: string, rewardCents: number) {
  const mail = beneficioReferido({ rewardCents })
  await sendEmail({ to, subject: mail.subject, html: mail.html, text: mail.text })
}

export async function notifyIncidentResolved(
  to: string,
  input: { incidentNumber: number; orderCode: string; decision: IncidentDecision; amountCents: number; note: string | null },
) {
  const mail = incidenciaResuelta(input)
  await sendEmail({ to, subject: mail.subject, html: mail.html, text: mail.text })
}
