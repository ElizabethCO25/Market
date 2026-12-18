import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"
import { brand } from "@/config/brand"
import { renderAuthTemplates, AUTH_TEMPLATE_FILES } from "../auth"
import { bienvenida, beneficioReferido, confirmacionCuenta, incidenciaResuelta, pedidoRegistrado, recuperarContrasena } from "../templates"
import { escapeHtml } from "../layout"

const orderInput = {
  code: "P261220-001",
  deliveryLabel: "domingo 20/12/2026",
  deliveryWindow: "08:00–12:00",
  addressLine: "Calle Los Pinos 420",
  districtName: "Miraflores",
  lines: [{ name: "Fresa", detail: "0.5 kg", subtotalCents: 1250 }],
  subtotalCents: 4900,
  deliveryFeeCents: 790,
  incidentCreditCents: 1250,
  referralCreditCents: 0,
  totalCents: 4440,
  advanceCents: 2220,
  balanceCents: 2220,
  advancePercent: 50,
}

describe("plantillas de correo", () => {
  const all = [
    confirmacionCuenta({ confirmUrl: "https://ejemplo.test/confirmar?x=1&y=2" }),
    recuperarContrasena({ code: "739204", resetUrl: "https://ejemplo.test/recuperar" }),
    bienvenida({ referralCode: "LUCIA-15" }),
    pedidoRegistrado(orderInput),
    incidenciaResuelta({ incidentNumber: 7, orderCode: "P261220-001", decision: "CREDITO", amountCents: 1250 }),
    beneficioReferido({ rewardCents: 1500 }),
  ]

  it.each(all.map((e) => [e.subject, e] as const))("renderiza «%s» con HTML y texto", (_subject, email) => {
    expect(email.subject.length).toBeGreaterThan(5)
    expect(email.html).toContain("<!DOCTYPE html>")
    expect(email.html).toContain(brand.name)
    expect(email.html).not.toMatch(/undefined|NaN|\[object/)
    expect(email.text).not.toMatch(/<[a-z]+[ >]/i)
    expect(email.text).not.toMatch(/undefined|NaN/)
  })

  it("usa las cifras del dominio (mínimo S/ 49,00, envío gratis desde S/ 149,00)", () => {
    const welcome = bienvenida({ referralCode: null })
    expect(welcome.text).toContain("S/ 49,00")
    expect(welcome.text).toContain("S/ 149,00")
    expect(welcome.text).toContain("vie 24:00")
  })

  it("el pedido muestra adelanto del 50 % y el saldo contra entrega", () => {
    expect(pedidoRegistrado(orderInput).text).toContain("Adelanto 50 % (Yape / Plin): S/ 22,20")
  })

  it("escapa los datos de usuario en el HTML", () => {
    const email = pedidoRegistrado({ ...orderInput, addressLine: '<script>alert("x")</script>' })
    expect(email.html).not.toContain("<script>alert")
    expect(email.html).toContain("&lt;script&gt;")
    expect(escapeHtml("a&b")).toBe("a&amp;b")
  })

  it("el código de recuperación aparece completo y sin ambigüedad", () => {
    const email = recuperarContrasena({ code: "123456", resetUrl: "https://x.test/recuperar" })
    expect(email.html).toContain("123456")
    expect(email.text).toContain("123456")
  })
})

describe("plantillas de Supabase Auth", () => {
  it("los archivos en supabase/templates están al día con src/emails (npm run emails:build)", () => {
    const rendered = renderAuthTemplates()
    for (const key of Object.keys(AUTH_TEMPLATE_FILES) as (keyof typeof AUTH_TEMPLATE_FILES)[]) {
      const onDisk = readFileSync(resolve(__dirname, "../../../", AUTH_TEMPLATE_FILES[key]), "utf-8")
      expect(onDisk).toBe(rendered[key])
    }
  })

  it("conserva los placeholders de Supabase", () => {
    const { confirmation, recovery } = renderAuthTemplates()
    expect(confirmation).toContain("{{ .ConfirmationURL }}")
    expect(recovery).toContain("{{ .Token }}")
    expect(recovery).toContain("{{ .SiteURL }}/recuperar")
  })
})

describe("baja de correos e identificación del remitente (Ley 28493)", () => {
  const url = "https://ejemplo.test/correos/baja?t=abc"

  it("todo correo identifica al remitente: razón social, RUC, domicilio y correo", () => {
    for (const email of [
      confirmacionCuenta({ confirmUrl: "https://x.test" }),
      bienvenida({ referralCode: null }),
      pedidoRegistrado(orderInput),
      beneficioReferido({ rewardCents: 1500 }),
    ]) {
      expect(email.html).toContain(brand.legalName)
      expect(email.html).toContain(brand.ruc)
      expect(email.html).toContain(brand.email)
      expect(email.text).toContain(brand.ruc)
    }
  })

  it("los correos de beneficios ofrecen el enlace de baja y la baja por respuesta", () => {
    const email = beneficioReferido({ rewardCents: 1500, unsubscribeUrl: url })
    expect(email.html).toContain(escapeHtml(url))
    expect(email.html).toContain("Dejar de recibir estos correos")
    expect(email.text).toContain(url)
    expect(email.text).toContain("BAJA")
  })

  it("sin enlace, la baja se ofrece por respuesta al correo", () => {
    const email = bienvenida({ referralCode: null, unsubscribeUrl: null })
    expect(email.html).toContain("BAJA")
    expect(email.text).toContain("BAJA")
  })

  it("los avisos de servicio explican por qué llegan y enlazan la baja de beneficios", () => {
    const email = pedidoRegistrado({ ...orderInput, unsubscribeUrl: url })
    expect(email.html).toContain("Aviso de servicio")
    expect(email.html).toContain("Dejar de recibir beneficios y novedades")
  })

  it("los correos de seguridad declaran que no contienen publicidad", () => {
    expect(renderAuthTemplates().confirmation).toContain("no contiene publicidad")
    expect(renderAuthTemplates().recovery).toContain("no contiene publicidad")
  })
})
