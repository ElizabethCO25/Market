/**
 * Maquetado común de los correos de Market.
 *
 * Replica el lenguaje visual de la app (docs/design/stitch-design-system.md): fondo marfil
 * neutro, tarjeta blanca, cabecera verde corporativo, Cormorant Garamond para la marca y los
 * títulos, Montserrat para el texto. Reglas de maquetado para clientes de correo:
 *  - CSS en línea (Gmail y Outlook ignoran buena parte de <style>).
 *  - Tablas para estructura, ancho máximo de 600 px y cero JavaScript.
 *  - Todo valor dinámico pasa por `escapeHtml`.
 */

import { brand, formatPhone, whatsappUrl } from "@/config/brand"
import { weekdayName } from "@/domain/schedule"
import { DEFAULT_SETTINGS, type StoreSettings } from "@/domain/settings"

/** Tokens de color del sistema de diseño (modo claro: los correos no tienen modo oscuro). */
export const EMAIL_COLORS = {
  verdeCorporativo: "#0F3B24",
  verdeSuave: "#BFC896",
  verdeMarca: "#A3C52B",
  marfil: "#E8DFC8",
  fondo: "#F5F5F2",
  tarjeta: "#FFFFFF",
  superficieBaja: "#FAFAF8",
  superficieContenedor: "#F0EFEA",
  primarioContenedor: "#EBF3EA",
  texto: "#1D1D1F",
  textoVariante: "#6E6E73",
  borde: "#DDE5DC",
  exito: "#1A5213",
} as const

/** Escapa texto para HTML. Obligatorio para cualquier dato que venga de la base o del usuario. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

/** Texto de entrega en el pie: "domingos de 08:00 a 12:00 en Lima Metropolitana". */
export function deliveryLine(s: Pick<StoreSettings, "deliveryWeekday" | "deliveryWindow">): string {
  return `Entregas los ${weekdayName(s.deliveryWeekday)}s de ${s.deliveryWindow.replace("–", " a ")} en Lima Metropolitana`
}

/** Botón principal en forma de píldora (mismo estilo que los botones primarios de la app). */
export function button(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:24px auto 8px;">
  <tr><td style="background-color:${EMAIL_COLORS.verdeCorporativo};border-radius:9999px;">
    <a href="${escapeHtml(href)}" style="display:inline-block;padding:14px 28px;font-family:Montserrat,Arial,sans-serif;font-size:14px;font-weight:600;color:#FFFFFF;text-decoration:none;border-radius:9999px;">${escapeHtml(label)}</a>
  </td></tr>
</table>`
}

/** Caja destacada: marfil para información comercial, gris cálido para avisos de seguridad. */
export function infoBox(html: string, tone: "marfil" | "seguridad" | "primario" = "marfil"): string {
  const background =
    tone === "seguridad" ? EMAIL_COLORS.superficieContenedor : tone === "primario" ? EMAIL_COLORS.primarioContenedor : EMAIL_COLORS.marfil
  const color = tone === "seguridad" ? EMAIL_COLORS.textoVariante : EMAIL_COLORS.verdeCorporativo
  return `<div style="background-color:${background};border-radius:12px;padding:14px 16px;margin:16px 0;font-size:13px;line-height:20px;color:${color};">${html}</div>`
}

/** Caja con un código o importe grande (código de verificación, saldo a favor). */
export function valueBox(label: string, value: string, note?: string): string {
  return `<div style="background-color:${EMAIL_COLORS.superficieBaja};border:1px solid ${EMAIL_COLORS.borde};border-radius:14px;padding:20px;text-align:center;margin:24px 0;">
  <div style="font-size:12px;font-weight:500;color:${EMAIL_COLORS.textoVariante};margin-bottom:8px;">${escapeHtml(label)}</div>
  <div style="font-size:32px;font-weight:700;letter-spacing:6px;color:${EMAIL_COLORS.verdeCorporativo};font-variant-numeric:tabular-nums;">${escapeHtml(value)}</div>
  ${note ? `<div style="font-size:11px;color:${EMAIL_COLORS.textoVariante};margin-top:8px;">${escapeHtml(note)}</div>` : ""}
</div>`
}

/** Filas de dato clave-valor (fecha, dirección, método de pago). */
export function detailRows(rows: { label: string; value: string }[]): string {
  const items = rows
    .map(
      (r) => `<tr>
    <td style="padding:3px 0;font-size:13px;line-height:20px;color:${EMAIL_COLORS.textoVariante};">${escapeHtml(r.label)}</td>
    <td align="right" style="padding:3px 0;font-size:13px;line-height:20px;font-weight:600;color:${EMAIL_COLORS.texto};">${escapeHtml(r.value)}</td>
  </tr>`,
    )
    .join("")
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${EMAIL_COLORS.superficieBaja};border:1px solid ${EMAIL_COLORS.borde};border-radius:14px;padding:12px 20px;margin:0 0 20px;">${items}</table>`
}

/** Filas de importes (resumen de pedido). `tone: "credito"` resalta descuentos y saldos aplicados. */
export function amountRows(
  rows: { label: string; value: string; tone?: "normal" | "credito" }[],
  total?: { label: string; value: string },
): string {
  const items = rows
    .map((r) => {
      const color = r.tone === "credito" ? EMAIL_COLORS.exito : EMAIL_COLORS.texto
      const weight = r.tone === "credito" ? 600 : 500
      return `<tr>
    <td style="padding:3px 0;font-size:13px;line-height:22px;color:${color};">${escapeHtml(r.label)}</td>
    <td align="right" style="padding:3px 0;font-size:13px;line-height:22px;font-weight:${weight};color:${color};font-variant-numeric:tabular-nums;">${escapeHtml(r.value)}</td>
  </tr>`
    })
    .join("")
  const totalRow = total
    ? `<tr><td colspan="2" style="padding:0;"><div style="border-top:1px solid ${EMAIL_COLORS.borde};margin:10px 0;"></div></td></tr>
  <tr>
    <td style="padding:3px 0;font-size:15px;font-weight:700;color:${EMAIL_COLORS.verdeCorporativo};">${escapeHtml(total.label)}</td>
    <td align="right" style="padding:3px 0;font-size:15px;font-weight:700;color:${EMAIL_COLORS.verdeCorporativo};font-variant-numeric:tabular-nums;">${escapeHtml(total.value)}</td>
  </tr>`
    : ""
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${EMAIL_COLORS.borde};border-radius:14px;padding:16px 20px;margin:0 0 20px;">${items}${totalRow}</table>`
}

/** Tarjeta de tres pasos numerados (bienvenida). */
export function stepsList(steps: { title: string; text: string }[]): string {
  const rows = steps
    .map(
      (s, i) => `<tr>
    <td valign="top" width="36" style="padding:8px 0;">
      <div style="width:28px;height:28px;line-height:28px;text-align:center;border-radius:9999px;background-color:${EMAIL_COLORS.primarioContenedor};color:${EMAIL_COLORS.verdeCorporativo};font-size:13px;font-weight:700;">${i + 1}</div>
    </td>
    <td valign="top" style="padding:8px 0 8px 8px;font-size:13px;line-height:19px;color:${EMAIL_COLORS.texto};">
      <strong style="color:${EMAIL_COLORS.verdeCorporativo};">${escapeHtml(s.title)}</strong><br>${escapeHtml(s.text)}
    </td>
  </tr>`,
    )
    .join("")
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${EMAIL_COLORS.borde};border-radius:14px;padding:8px 16px;margin:0 0 20px;">${rows}</table>`
}

export interface LayoutInput {
  /** Texto corto que los clientes muestran junto al asunto. */
  preheader: string
  /** Etiqueta pequeña sobre el título (p. ej. "Pedido registrado"). */
  badge: string
  title: string
  /** HTML del cuerpo, ya escapado por quien lo arma. */
  body: string
  /** Nota del pie sobre por qué se recibe el correo y cómo darse de baja (HTML ya escapado). */
  footerNote?: string
  settings?: StoreSettings
}

/** Envuelve el cuerpo con cabecera, tarjeta y pie de Market. Devuelve un documento HTML completo. */
export function layout({ preheader, badge, title, body, footerNote, settings = DEFAULT_SETTINGS }: LayoutInput): string {
  const phone = formatPhone(brand.whatsappNumber)
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light">
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:${EMAIL_COLORS.fondo};font-family:Montserrat,Arial,sans-serif;color:${EMAIL_COLORS.texto};-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${EMAIL_COLORS.fondo};padding:24px 16px;">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background-color:${EMAIL_COLORS.tarjeta};border:1px solid ${EMAIL_COLORS.borde};border-radius:16px;overflow:hidden;">
        <tr><td align="center" style="background-color:${EMAIL_COLORS.verdeCorporativo};padding:28px 32px;">
          <div style="font-family:'Cormorant Garamond',Georgia,serif;font-size:32px;font-weight:700;line-height:1.1;color:#FFFFFF;">${escapeHtml(brand.name)}</div>
          <div style="font-size:11px;font-weight:500;letter-spacing:0.4px;color:${EMAIL_COLORS.verdeSuave};margin-top:4px;">${escapeHtml(brand.tagline)}</div>
        </td></tr>
        <tr><td style="padding:32px;">
          <span style="display:inline-block;background-color:${EMAIL_COLORS.primarioContenedor};color:${EMAIL_COLORS.verdeCorporativo};font-size:11px;font-weight:600;padding:5px 12px;border-radius:9999px;margin-bottom:16px;">${escapeHtml(badge)}</span>
          <h1 style="font-family:'Cormorant Garamond',Georgia,serif;font-size:28px;font-weight:600;line-height:34px;letter-spacing:-0.25px;color:${EMAIL_COLORS.verdeCorporativo};margin:0 0 12px;">${escapeHtml(title)}</h1>
          ${body}
        </td></tr>
        <tr><td align="center" style="background-color:${EMAIL_COLORS.superficieBaja};border-top:1px solid ${EMAIL_COLORS.borde};padding:24px 32px;font-size:12px;line-height:18px;color:${EMAIL_COLORS.textoVariante};">
          <div>${escapeHtml(brand.name)} · ${escapeHtml(deliveryLine(settings))}</div>
          <div style="margin-top:6px;">¿Necesitas ayuda? Escríbenos a <a href="mailto:${escapeHtml(brand.email)}" style="color:${EMAIL_COLORS.verdeCorporativo};font-weight:600;text-decoration:none;">${escapeHtml(brand.email)}</a> o por <a href="${escapeHtml(whatsappUrl())}" style="color:${EMAIL_COLORS.verdeCorporativo};font-weight:600;text-decoration:none;">WhatsApp ${escapeHtml(phone)}</a></div>
          <div style="margin-top:12px;font-size:11px;color:${EMAIL_COLORS.textoVariante};">${escapeHtml(brand.legalName)} · RUC ${escapeHtml(brand.ruc)} · ${escapeHtml(brand.legalAddress)}</div>
          ${footerNote ? `<div style="margin-top:12px;font-size:11px;line-height:16px;color:${EMAIL_COLORS.textoVariante};">${footerNote}</div>` : ""}
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`
}

/** Pie en texto plano, equivalente al de `layout`. */
export function textFooter(settings: StoreSettings = DEFAULT_SETTINGS, note?: string): string {
  return [
    ...(note ? [note, ""] : []),
    "--",
    `${brand.name} · ${deliveryLine(settings)}`,
    `Ayuda: ${brand.email} · WhatsApp ${formatPhone(brand.whatsappNumber)}`,
    `${brand.legalName} · RUC ${brand.ruc} · ${brand.legalAddress}`,
  ].join("\n")
}
