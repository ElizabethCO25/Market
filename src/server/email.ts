/** Envío de correos transaccionales (constancias y respuestas de reclamos). */

import "server-only"
import { brand } from "@/config/brand"

export interface EmailMessage {
  to: string
  subject: string
  /** Versión en texto plano (obligatoria: algunos clientes no muestran HTML). */
  text: string
  /** Versión HTML maquetada con src/emails. */
  html?: string
  /** Cabeceras extra (p. ej. List-Unsubscribe para la baja en un clic de Gmail y Outlook). */
  headers?: Record<string, string>
  attachments?: { filename: string; content: Uint8Array }[]
}

/**
 * Adaptador de correo. Con RESEND_API_KEY envía por Resend; sin ella (desarrollo) solo registra
 * en consola. Nunca lanza: un fallo de correo no debe impedir registrar un reclamo.
 */
export async function sendEmail(message: EmailMessage): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    console.info(`[correo:dev] Para: ${message.to.replace(/^(.{2}).*@/, "$1***@")} · Asunto: ${message.subject}`)
    return false
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || `${brand.name} <${brand.email}>`,
        to: [message.to],
        subject: message.subject,
        text: message.text,
        ...(message.html ? { html: message.html } : {}),
        ...(message.headers ? { headers: message.headers } : {}),
        attachments: message.attachments?.map((a) => ({
          filename: a.filename,
          content: Buffer.from(a.content).toString("base64"),
        })),
      }),
    })
    if (!res.ok) console.error(`[correo] Resend respondió ${res.status}`)
    return res.ok
  } catch (error) {
    console.error("[correo] No se pudo enviar", error)
    return false
  }
}
