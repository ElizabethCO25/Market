import { PDFDocument, rgb, StandardFonts, type PDFFont, type PDFPage } from "pdf-lib"
import { brand, formatPhone } from "@/config/brand"
import { formatLimaDate } from "@/domain/schedule"
import type { ComplaintReceipt } from "@/features/types"

/** Las fuentes estándar del PDF usan WinAnsi: se reemplazan caracteres fuera de Latin-1. */
function safe(text: string): string {
  return text.replace(/[^\x20-\x7E\xA0-\xFF\n]/g, (c) => (c === "—" || c === "–" ? "-" : c === "“" || c === "”" ? '"' : "?"))
}

function wrap(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const lines: string[] = []
  for (const paragraph of safe(text).split("\n")) {
    let line = ""
    for (const word of paragraph.split(/\s+/)) {
      const candidate = line ? `${line} ${word}` : word
      if (font.widthOfTextAtSize(candidate, size) > maxWidth && line) {
        lines.push(line)
        line = word
      } else {
        line = candidate
      }
    }
    lines.push(line)
  }
  return lines
}

const DOC_LABEL: Record<string, string> = { DNI: "DNI", CE: "Carné de extranjería", PASAPORTE: "Pasaporte", OTRO: "Otro" }

/** Hoja de reclamación en PDF (navegador y servidor). */
export async function buildComplaintPdf(r: ComplaintReceipt): Promise<Uint8Array> {
  const pdf = await PDFDocument.create()
  pdf.setTitle(`Hoja de reclamación ${r.sheetNumber}`)
  pdf.setAuthor(brand.legalName)
  const regular = await pdf.embedFont(StandardFonts.Helvetica)
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold)
  const green = rgb(0.18, 0.35, 0.24)
  const muted = rgb(0.35, 0.35, 0.35)
  const margin = 48
  const width = 595.28
  const height = 841.89
  const contentWidth = width - margin * 2

  let page: PDFPage = pdf.addPage([width, height])
  let y = height - margin

  const ensure = (needed: number) => {
    if (y - needed < margin) {
      page = pdf.addPage([width, height])
      y = height - margin
    }
  }
  const text = (value: string, opts: { font?: PDFFont; size?: number; color?: ReturnType<typeof rgb> } = {}) => {
    const font = opts.font ?? regular
    const size = opts.size ?? 10
    for (const line of wrap(value, font, size, contentWidth)) {
      ensure(size + 4)
      page.drawText(line, { x: margin, y: y - size, size, font, color: opts.color ?? rgb(0.1, 0.1, 0.1) })
      y -= size + 4
    }
  }
  const field = (label: string, value: string) => {
    text(label, { font: bold, size: 9, color: muted })
    text(value || "-", { size: 10 })
    y -= 4
  }
  const section = (title: string) => {
    y -= 8
    ensure(30)
    text(title, { font: bold, size: 12, color: green })
    page.drawLine({ start: { x: margin, y }, end: { x: width - margin, y }, thickness: 0.5, color: green })
    y -= 8
  }

  text("LIBRO DE RECLAMACIONES", { font: bold, size: 16, color: green })
  text(`Hoja de reclamación N.° ${r.sheetNumber}`, { font: bold, size: 12 })
  text(`Fecha de registro: ${formatLimaDate(new Date(r.createdAt))} · Respuesta a más tardar el ${formatLimaDate(new Date(r.dueAt))}`, {
    size: 9,
    color: muted,
  })

  section("Proveedor")
  field("Razón social", `${brand.legalName} · RUC ${brand.ruc}`)
  field("Domicilio", brand.legalAddress)
  field("Contacto", `${formatPhone(brand.whatsappNumber)} · ${brand.email}`)

  section("1. Identificación del consumidor")
  field("Nombres y apellidos", r.consumerName)
  field("Documento", `${DOC_LABEL[r.documentType] ?? r.documentType} ${r.documentNumber}`)
  field("Domicilio", r.address)
  field("Teléfono / correo", [r.phone, r.email].filter(Boolean).join(" · "))
  if (r.isMinor) field("Padre, madre o tutor", r.guardianName)

  section("2. Identificación del bien contratado")
  field("Tipo", r.goodType === "PRODUCTO" ? "Producto" : "Servicio")
  field("Descripción", r.goodDescription)
  field("N.° de pedido / fecha / monto", [r.orderCode || "-", r.eventDate || "-", r.amount ? `S/ ${r.amount}` : "-"].join(" · "))

  section(`3. Detalle de la ${r.kind === "RECLAMO" ? "reclamación (reclamo)" : "reclamación (queja)"}`)
  field("Detalle", r.detail)
  field("Pedido del consumidor", r.request)

  section("Observaciones")
  text(
    "Reclamo: disconformidad relacionada a los productos o servicios. Queja: disconformidad no relacionada a los productos o servicios, o malestar respecto a la atención al público. La formulación del reclamo no impide acudir a otras vías de solución de controversias ni es requisito previo para interponer una denuncia ante el INDECOPI.",
    { size: 8, color: muted },
  )

  return pdf.save()
}

/** Descarga el PDF en el navegador. */
export async function downloadComplaintPdf(r: ComplaintReceipt) {
  const bytes = await buildComplaintPdf(r)
  const blob = new Blob([bytes as BlobPart], { type: "application/pdf" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `${r.sheetNumber}.pdf`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
