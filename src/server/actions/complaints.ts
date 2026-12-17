"use server"

/** Server Action del Libro de Reclamaciones (sin cuenta): valida, asigna número de hoja, guarda y envía constancia. */

import { headers } from "next/headers"
import { brand } from "@/config/brand"
import { complaintCounterKey, complaintDueDate, formatSheetNumber } from "@/domain/complaint"
import { parseSoles } from "@/domain/money"
import { complaintSchema, firstIssue } from "@/features/schemas"
import type { ActionResult, ComplaintInput, ComplaintReceipt } from "@/features/types"
import { buildComplaintPdf } from "@/lib/complaint-pdf"
import { getDb } from "../db"
import { sendEmail } from "../email"
import { rateLimit } from "../rate-limit"
import { getAuthUser } from "../viewer"
import { fail, ok, run } from "./run"

/** Libro de Reclamaciones: accesible sin registro. Envía copia al correo del consumidor. */
export async function submitComplaintAction(input: ComplaintInput): Promise<ActionResult<ComplaintReceipt>> {
  return run(async () => {
    const parsed = complaintSchema.safeParse(input)
    if (!parsed.success) return fail(firstIssue(parsed.error))
    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local"
    if (!rateLimit(`complaint:${ip}`, 3, 10 * 60_000)) {
      return fail("Recibimos varios registros seguidos desde tu conexión. Inténtalo en unos minutos.", "RATE_LIMIT")
    }
    const data = parsed.data
    const user = await getAuthUser()
    const db = getDb()
    const now = new Date()
    const complaint = await db.$transaction(async (tx) => {
      const key = complaintCounterKey(now)
      const [{ valor }] = await tx.$queryRaw<{ valor: number }[]>`
        INSERT INTO contadores_pedido (fecha, valor) VALUES (${key}, 1)
        ON CONFLICT (fecha) DO UPDATE SET valor = contadores_pedido.valor + 1
        RETURNING valor`
      return tx.complaint.create({
        data: {
          sheetNumber: formatSheetNumber(now, Number(valor)),
          kind: data.kind,
          consumerName: data.consumerName,
          documentType: data.documentType,
          documentNumber: data.documentNumber,
          email: data.email,
          phone: data.phone || null,
          address: data.address,
          guardianName: data.isMinor ? data.guardianName : null,
          isMinor: data.isMinor,
          goodType: data.goodType,
          amountCents: data.amount ? parseSoles(data.amount) : null,
          goodDescription: data.goodDescription,
          detail: data.detail,
          request: data.request,
          orderCode: data.orderCode || null,
          eventDate: data.eventDate ? new Date(`${data.eventDate}T05:00:00Z`) : null,
          profileId: user?.id ?? null,
          dueAt: complaintDueDate(now),
          createdAt: now,
        },
      })
    })
    const receipt: ComplaintReceipt = {
      ...input,
      ...data,
      phone: data.phone,
      sheetNumber: complaint.sheetNumber,
      createdAt: complaint.createdAt.toISOString(),
      dueAt: complaint.dueAt.toISOString(),
    }
    const pdf = await buildComplaintPdf(receipt)
    await sendEmail({
      to: data.email,
      subject: `${brand.name} · Hoja de reclamación ${complaint.sheetNumber}`,
      text: `Hola ${data.consumerName}:\n\nRegistramos tu ${data.kind === "RECLAMO" ? "reclamo" : "queja"} con el número de hoja ${complaint.sheetNumber}. Te responderemos dentro del plazo legal.\n\nAdjuntamos una copia en PDF.\n\n${brand.legalName} · RUC ${brand.ruc}`,
      attachments: [{ filename: `${complaint.sheetNumber}.pdf`, content: pdf }],
    })
    return ok(receipt)
  })
}
