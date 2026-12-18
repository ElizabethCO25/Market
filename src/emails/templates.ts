/**
 * Plantillas de correo de Market (es-PE). Cada función devuelve asunto, HTML y texto plano.
 *
 * Fuente única: las usan (a) el servidor, para correos transaccionales vía Resend, y
 * (b) `scripts/build-auth-emails.ts`, que genera las plantillas de Supabase Auth
 * (`supabase/templates/*.html`) con los placeholders `{{ .ConfirmationURL }}`, `{{ .Token }}`
 * y `{{ .SiteURL }}`. Así el diseño de la confirmación y la recuperación vive en un solo lugar.
 *
 * Cifras y reglas: src/domain (mínimo, envío, adelanto, cierre, entrega). No se escriben a mano.
 */

import { brand } from "@/config/brand"
import { formatPEN } from "@/domain/money"
import { cutoffLabel } from "@/domain/schedule"
import { REFERRAL_REWARD_CENTS } from "@/domain/referral"
import { DEFAULT_SETTINGS, type StoreSettings } from "@/domain/settings"
import { amountRows, button, detailRows, escapeHtml, infoBox, layout, stepsList, textFooter, valueBox } from "./layout"

export interface RenderedEmail {
  subject: string
  html: string
  text: string
}

/**
 * Tipo de correo según la Ley 28493 y el Código del Consumidor (art. 58):
 *  - "seguridad": lo pide la persona (confirmación, recuperación). Sin publicidad.
 *  - "servicio": aviso de un pedido o incidencia en curso. Se envía aunque haya baja.
 *  - "beneficios": bienvenida y saldo por referidos. Se deja de enviar con la baja.
 * Todos identifican al remitente (razón social, RUC, domicilio y correo) en el pie.
 */
export type EmailKind = "seguridad" | "servicio" | "beneficios"

/** Nota del pie con el motivo del envío y la forma de darse de baja (enlace y/o respuesta "BAJA"). */
export function footerNote(kind: EmailKind, unsubscribeUrl?: string | null): { html: string; text: string } {
  const reply = `responde a este correo o escribe a ${brand.email} con la palabra BAJA`
  const link = (label: string) =>
    unsubscribeUrl ? `<a href="${escapeHtml(unsubscribeUrl)}" style="color:#0F3B24;font-weight:600;text-decoration:underline;">${label}</a>` : ""
  if (kind === "seguridad") {
    const t = "Correo de seguridad: se envía solo cuando tú lo solicitas y no contiene publicidad."
    return { html: escapeHtml(t), text: t }
  }
  if (kind === "servicio") {
    const html = `Aviso de servicio sobre tu pedido: lo recibes aunque te hayas dado de baja de beneficios y novedades.${
      unsubscribeUrl ? ` ${link("Dejar de recibir beneficios y novedades")}.` : ""
    }`
    const text = `Aviso de servicio sobre tu pedido.${unsubscribeUrl ? ` Para dejar de recibir beneficios y novedades: ${unsubscribeUrl}` : ""}`
    return { html, text }
  }
  const html = `Recibes este correo porque tienes una cuenta en ${escapeHtml(brand.name)}. ${
    unsubscribeUrl ? `${link("Dejar de recibir estos correos")} o ${escapeHtml(reply)}.` : `Para dejar de recibirlos, ${escapeHtml(reply)}.`
  }`
  const text = `Recibes este correo porque tienes una cuenta en ${brand.name}. Para dejar de recibirlos${
    unsubscribeUrl ? `: ${unsubscribeUrl}, o ${reply}.` : `, ${reply}.`
  }`
  return { html, text }
}

const siteUrl = (path = "") => `${brand.siteUrl.replace(/\/$/, "")}${path}`

/* ─────────────────────── 1. Confirmación de cuenta (Supabase Auth) ─────────────────────── */

export function confirmacionCuenta({ confirmUrl }: { confirmUrl: string }): RenderedEmail {
  const subject = "Confirma tu correo en Market"
  const body = `
    <p style="font-size:14px;line-height:22px;margin:0 0 16px;">Gracias por crear tu cuenta en ${escapeHtml(brand.name)}. Confirma tu correo para activar tu acceso y empezar a armar tu pedido de la semana.</p>
    ${button(confirmUrl, "Confirmar mi correo")}
    <p style="font-size:12px;line-height:18px;color:#6E6E73;margin:20px 0 0;">Si el botón no funciona, copia este enlace en tu navegador:<br><span style="word-break:break-all;">${confirmUrl}</span></p>
    <p style="font-size:13px;line-height:20px;color:#6E6E73;margin:20px 0 0;">Si no creaste una cuenta en ${escapeHtml(brand.name)}, puedes ignorar este mensaje.</p>`
  const html = layout({
    preheader: "Confirma tu correo para activar tu cuenta en Market.",
    badge: "Confirmación de cuenta",
    title: "Confirma tu correo para empezar",
    body,
    footerNote: footerNote("seguridad").html,
  })
  const text = [
    "Confirma tu correo para empezar",
    "",
    `Gracias por crear tu cuenta en ${brand.name}. Abre este enlace para confirmar tu correo:`,
    confirmUrl,
    "",
    `Si no creaste una cuenta en ${brand.name}, ignora este mensaje.`,
    "",
    textFooter(undefined, footerNote("seguridad").text),
  ].join("\n")
  return { subject, html, text }
}

/* ─────────────────────── 2. Recuperación de contraseña (Supabase Auth, OTP de 6 dígitos) ─────────────────────── */

export function recuperarContrasena({ code, resetUrl }: { code: string; resetUrl: string }): RenderedEmail {
  const subject = "Tu código para restablecer tu contraseña"
  const body = `
    <p style="font-size:14px;line-height:22px;margin:0 0 16px;">Recibimos una solicitud para cambiar la contraseña de tu cuenta en ${escapeHtml(brand.name)}. Ingresa este código de 6 dígitos en la pantalla de recuperación para crear una nueva contraseña:</p>
    ${valueBox("Código de recuperación", code, "Vence en 1 hora")}
    ${button(resetUrl, "Cambiar mi contraseña")}
    ${infoBox(
      `<strong>¿No solicitaste este cambio?</strong> No compartas este código con nadie. Si no fuiste tú, ignora este correo: tu contraseña actual seguirá funcionando sin cambios.`,
      "seguridad",
    )}`
  const html = layout({
    preheader: "Tu código para restablecer la contraseña de Market.",
    badge: "Seguridad de la cuenta",
    title: "Código para restablecer tu contraseña",
    body,
    footerNote: footerNote("seguridad").html,
  })
  const text = [
    "Código para restablecer tu contraseña",
    "",
    `Ingresa este código de 6 dígitos en ${resetUrl} para crear una nueva contraseña:`,
    code,
    "",
    "El código vence en 1 hora. Si no solicitaste el cambio, ignora este correo y no compartas el código.",
    "",
    textFooter(undefined, footerNote("seguridad").text),
  ].join("\n")
  return { subject, html, text }
}

/* ─────────────────────── 3. Bienvenida (cuenta activa) ─────────────────────── */

export interface WelcomeInput {
  referralCode: string | null
  unsubscribeUrl?: string | null
  settings?: StoreSettings
}

export function bienvenida({ referralCode, unsubscribeUrl, settings = DEFAULT_SETTINGS }: WelcomeInput): RenderedEmail {
  const note = footerNote("beneficios", unsubscribeUrl)
  const subject = "Tu cuenta en Market ya está activa"
  const minimo = formatPEN(settings.minOrderCents)
  const envioGratis = formatPEN(settings.freeShippingThresholdCents)
  const cierre = cutoffLabel(settings)
  const steps = [
    { title: `Arma tu pedido hasta el ${cierre}`, text: `Elige tus productos por peso o unidad. Pedido mínimo ${minimo} y envío gratis desde ${envioGratis} en tu distrito.` },
    { title: `Reserva con el ${settings.advancePercent} % de adelanto`, text: "Pagas la mitad por Yape o Plin al registrar tu pedido y el resto al recibirlo." },
    { title: `Recibe el ${weekdayLabel(settings.deliveryWeekday)} entre ${settings.deliveryWindow.replace("–", " y ")}`, text: "Si algún producto no llega en buen estado, repórtalo y recupera saldo a favor." },
  ]
  const referral = referralCode
    ? `${infoBox(
        `<strong style="display:block;margin-bottom:4px;">Comparte tu código y gana ${formatPEN(REFERRAL_REWARD_CENTS)} por cada amigo</strong>
         <span style="font-size:18px;font-weight:700;letter-spacing:2px;">${escapeHtml(referralCode)}</span><br>
         <span style="font-size:12px;">Tu amigo recibe ${formatPEN(REFERRAL_REWARD_CENTS)} en su primer pedido y tú sumas ${formatPEN(REFERRAL_REWARD_CENTS)} en tu saldo por referidos.</span>`,
        "primario",
      )}`
    : ""
  const body = `
    <p style="font-size:14px;line-height:22px;margin:0 0 16px;">Nos alegra tenerte en ${escapeHtml(brand.name)}. Cada semana seleccionamos frutas y verduras frescas para llevarlas a tu casa el ${weekdayLabel(settings.deliveryWeekday)} por la mañana.</p>
    ${stepsList(steps)}
    ${referral}
    ${button(siteUrl("/"), "Explorar el catálogo")}`
  const html = layout({
    preheader: "Tu cuenta ya está activa. Así funciona tu primer pedido.",
    badge: "Bienvenida",
    title: "Tu cuenta ya está activa",
    body,
    footerNote: note.html,
    settings,
  })
  const text = [
    "Tu cuenta ya está activa",
    "",
    `Nos alegra tenerte en ${brand.name}. Así funciona tu pedido semanal:`,
    `1. Arma tu pedido hasta el ${cierre}. Mínimo ${minimo}; envío gratis desde ${envioGratis}.`,
    `2. Reserva con el ${settings.advancePercent} % de adelanto por Yape o Plin y paga el resto al recibirlo.`,
    `3. Recibe el ${weekdayLabel(settings.deliveryWeekday)} entre ${settings.deliveryWindow.replace("–", " y ")}.`,
    ...(referralCode ? ["", `Tu código para invitar amigos: ${referralCode}`] : []),
    "",
    `Explora el catálogo: ${siteUrl("/")}`,
    "",
    textFooter(settings, note.text),
  ].join("\n")
  return { subject, html, text }
}

/* ─────────────────────── 4. Pedido registrado y adelanto ─────────────────────── */

export interface OrderEmailLine {
  name: string
  detail: string
  subtotalCents: number
}

export interface OrderEmailInput {
  code: string
  deliveryLabel: string
  deliveryWindow: string
  addressLine: string
  districtName: string
  lines: OrderEmailLine[]
  subtotalCents: number
  deliveryFeeCents: number
  incidentCreditCents: number
  referralCreditCents: number
  totalCents: number
  advanceCents: number
  balanceCents: number
  advancePercent: number
  unsubscribeUrl?: string | null
  settings?: StoreSettings
}

export function pedidoRegistrado(input: OrderEmailInput): RenderedEmail {
  const settings = input.settings ?? DEFAULT_SETTINGS
  const note = footerNote("servicio", input.unsubscribeUrl)
  const subject = `Pedido ${input.code} registrado: falta el adelanto`
  const amountHtml = amountRows(
    [
      { label: `Subtotal de productos (${input.lines.length} ítems)`, value: formatPEN(input.subtotalCents) },
      { label: "Envío", value: input.deliveryFeeCents === 0 ? "Gratis" : formatPEN(input.deliveryFeeCents) },
      ...(input.incidentCreditCents > 0
        ? [{ label: "Saldo por incidencias aplicado", value: `-${formatPEN(input.incidentCreditCents)}`, tone: "credito" as const }]
        : []),
      ...(input.referralCreditCents > 0
        ? [{ label: "Saldo por referidos aplicado", value: `-${formatPEN(input.referralCreditCents)}`, tone: "credito" as const }]
        : []),
    ],
    { label: "Total del pedido", value: formatPEN(input.totalCents) },
  )
  const body = `
    <p style="font-size:14px;line-height:22px;margin:0 0 16px;">Recibimos tu pedido de la semana. Para reservar tu cupo de reparto, paga el adelanto por Yape o Plin. Cuando lo confirmemos, tu pedido pasará a preparación.</p>
    ${detailRows([
      { label: "Entrega", value: `${input.deliveryLabel}, ${input.deliveryWindow.replace("–", " a ")}` },
      { label: "Dirección", value: `${input.addressLine} · ${input.districtName}` },
      { label: "Método de adelanto", value: "Yape / Plin" },
    ])}
    ${amountHtml}
    ${infoBox(
      `<strong style="display:block;font-size:14px;margin-bottom:4px;">Adelanto ${input.advancePercent} % (Yape / Plin): ${formatPEN(input.advanceCents)}</strong>
       Saldo contra entrega: ${formatPEN(input.balanceCents)}. Puede ajustarse al peso exacto de tus productos.`,
      "primario",
    )}
    ${button(siteUrl("/pedidos"), "Ver seguimiento del pedido")}
    <p style="font-size:13px;line-height:20px;color:#6E6E73;margin:20px 0 0;">¿Necesitas cambiar tu entrega? Escríbenos antes del ${cutoffLabel(settings)} por WhatsApp o a ${escapeHtml(brand.email)}.</p>`
  const html = layout({
    preheader: `Tu pedido ${input.code} está registrado. Paga el adelanto para reservar tu cupo.`,
    badge: "Pedido registrado",
    title: `Tu pedido ${input.code} está registrado`,
    body,
    footerNote: note.html,
    settings,
  })
  const text = [
    `Tu pedido ${input.code} está registrado`,
    "",
    "Para reservar tu cupo de reparto, paga el adelanto por Yape o Plin. Cuando lo confirmemos, tu pedido pasará a preparación.",
    "",
    `Entrega: ${input.deliveryLabel}, ${input.deliveryWindow.replace("–", " a ")}`,
    `Dirección: ${input.addressLine} · ${input.districtName}`,
    "",
    "Productos:",
    ...input.lines.map((l) => `- ${l.name} (${l.detail}): ${formatPEN(l.subtotalCents)}`),
    "",
    `Subtotal: ${formatPEN(input.subtotalCents)}`,
    `Envío: ${input.deliveryFeeCents === 0 ? "Gratis" : formatPEN(input.deliveryFeeCents)}`,
    ...(input.incidentCreditCents > 0 ? [`Saldo por incidencias: -${formatPEN(input.incidentCreditCents)}`] : []),
    ...(input.referralCreditCents > 0 ? [`Saldo por referidos: -${formatPEN(input.referralCreditCents)}`] : []),
    `Total: ${formatPEN(input.totalCents)}`,
    `Adelanto ${input.advancePercent} % (Yape / Plin): ${formatPEN(input.advanceCents)}`,
    `Saldo contra entrega: ${formatPEN(input.balanceCents)} (puede ajustarse al peso exacto)`,
    "",
    `Seguimiento: ${siteUrl("/pedidos")}`,
    "",
    textFooter(settings, note.text),
  ].join("\n")
  return { subject, html, text }
}

/* ─────────────────────── 5. Incidencia resuelta ─────────────────────── */

export type IncidentDecision = "CREDITO" | "REEMBOLSO" | "REPOSICION"

export interface IncidentEmailInput {
  incidentNumber: number
  orderCode: string
  decision: IncidentDecision
  amountCents: number
  note?: string | null
  unsubscribeUrl?: string | null
  settings?: StoreSettings
}

export function incidenciaResuelta(input: IncidentEmailInput): RenderedEmail {
  const settings = input.settings ?? DEFAULT_SETTINGS
  const footer = footerNote("servicio", input.unsubscribeUrl)
  const number = `INC-${String(input.incidentNumber).padStart(3, "0")}`
  const amount = formatPEN(input.amountCents)
  const copy = incidentCopy(input.decision, amount)
  const noteHtml = input.note ? `<p style="font-size:13px;line-height:20px;color:#6E6E73;margin:16px 0 0;"><strong style="color:#1D1D1F;">Nota del equipo:</strong> ${escapeHtml(input.note)}</p>` : ""
  const body = `
    <p style="font-size:14px;line-height:22px;margin:0 0 16px;">Revisamos tu reporte ${number} sobre el pedido ${escapeHtml(input.orderCode)} y ya lo resolvimos.</p>
    ${copy.box}
    <p style="font-size:14px;line-height:22px;margin:0 0 16px;">${copy.howTo}</p>
    ${noteHtml}
    ${button(siteUrl(copy.cta === "nuevo" ? "/" : "/pedidos"), copy.cta === "nuevo" ? "Hacer un nuevo pedido" : "Ver mis pedidos")}`
  const html = layout({
    preheader: `${copy.title} (${number}).`,
    badge: "Incidencia resuelta",
    title: copy.title,
    body,
    footerNote: footer.html,
    settings,
  })
  const text = [
    copy.title,
    "",
    `Revisamos tu reporte ${number} sobre el pedido ${input.orderCode} y ya lo resolvimos.`,
    copy.plain,
    copy.howToPlain,
    ...(input.note ? ["", `Nota del equipo: ${input.note}`] : []),
    "",
    textFooter(settings, footer.text),
  ].join("\n")
  return { subject: copy.subject, html, text }
}

function incidentCopy(decision: IncidentDecision, amount: string) {
  if (decision === "CREDITO") {
    return {
      subject: `Acreditamos ${amount} a tu saldo a favor`,
      title: `Acreditamos ${amount} a tu saldo a favor`,
      box: valueBox("Saldo por incidencias disponible", amount, "Listo para usar en tu próximo pedido"),
      howTo: "En el resumen de tu próximo pedido, activa la opción <strong>Saldo por incidencias</strong> antes de confirmar. Puedes desmarcarla si prefieres no usarla.",
      howToPlain: "Cómo usarlo: en el resumen de tu próximo pedido, activa Saldo por incidencias antes de confirmar.",
      plain: `Acreditamos ${amount} a tu saldo por incidencias, listo para tu próximo pedido.`,
      cta: "nuevo" as const,
    }
  }
  if (decision === "REEMBOLSO") {
    return {
      subject: "Gestionaremos el reembolso de tu incidencia",
      title: "Tu reembolso está en proceso",
      box: infoBox(`<strong>Monto a reembolsar: ${amount}</strong><br>Lo transferiremos a tu Yape o Plin.`, "primario"),
      howTo: "Si necesitas confirmar el número a donde enviamos el reembolso, te escribiremos por WhatsApp.",
      howToPlain: "Si necesitas confirmar el número a donde enviamos el reembolso, te escribiremos por WhatsApp.",
      plain: `Gestionaremos un reembolso de ${amount} a tu Yape o Plin.`,
      cta: "pedidos" as const,
    }
  }
  return {
    subject: "Repondremos tu producto en el próximo pedido",
    title: "Te reponemos el producto",
    box: infoBox("<strong>Reposición sin costo</strong><br>Lo incluiremos en tu siguiente pedido.", "primario"),
    howTo: "No tienes que hacer nada: revisa tu siguiente pedido y te confirmaremos la entrega.",
    howToPlain: "No tienes que hacer nada: revisa tu siguiente pedido y te confirmaremos la entrega.",
    plain: "Incluiremos la reposición sin costo en tu siguiente pedido.",
    cta: "pedidos" as const,
  }
}

/* ─────────────────────── 6. Beneficio por invitación (referidos) ─────────────────────── */

export function beneficioReferido({
  rewardCents,
  unsubscribeUrl,
  settings = DEFAULT_SETTINGS,
}: {
  rewardCents: number
  unsubscribeUrl?: string | null
  settings?: StoreSettings
}): RenderedEmail {
  const amount = formatPEN(rewardCents)
  const note = footerNote("beneficios", unsubscribeUrl)
  const subject = `Sumaste ${amount} en tu saldo por referidos`
  const body = `
    <p style="font-size:14px;line-height:22px;margin:0 0 16px;">Una persona que invitaste hizo su primer pedido en ${escapeHtml(brand.name)}. Tal como te prometimos, tu recompensa ya está en tu cuenta.</p>
    ${valueBox("Saldo por referidos acreditado", `+${amount}`, "Disponible de inmediato en el resumen de tu pedido")}
    ${button(siteUrl("/perfil"), "Usar mi saldo ahora")}`
  const html = layout({
    preheader: `Sumaste ${amount} en tu saldo por referidos.`,
    badge: "Beneficio por invitación",
    title: `Sumaste ${amount} en tu saldo por referidos`,
    body,
    footerNote: note.html,
    settings,
  })
  const text = [
    `Sumaste ${amount} en tu saldo por referidos`,
    "",
    `Una persona que invitaste hizo su primer pedido en ${brand.name}. Tu recompensa ya está en tu cuenta y la puedes usar en tu próximo pedido.`,
    "",
    `Ver tu saldo: ${siteUrl("/perfil")}`,
    "",
    textFooter(settings, note.text),
  ].join("\n")
  return { subject, html, text }
}

/* ─────────────────────── Auxiliares ─────────────────────── */

function weekdayLabel(weekday: number): string {
  return ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"][weekday] ?? ""
}

