/**
 * Plantillas de Supabase Auth generadas desde src/emails. Los placeholders de Go template
 * (`{{ .ConfirmationURL }}`, `{{ .Token }}`, `{{ .SiteURL }}`) los rellena Supabase al enviar.
 * `npm run emails:build` escribe los archivos en supabase/templates/ (no editar a mano).
 */
import { confirmacionCuenta, recuperarContrasena } from "./templates"

export const AUTH_TEMPLATE_FILES = {
  confirmation: "supabase/templates/confirmation.html",
  recovery: "supabase/templates/recovery.html",
} as const

export function renderAuthTemplates(): Record<keyof typeof AUTH_TEMPLATE_FILES, string> {
  return {
    confirmation: confirmacionCuenta({ confirmUrl: "{{ .ConfirmationURL }}" }).html,
    recovery: recuperarContrasena({ code: "{{ .Token }}", resetUrl: "{{ .SiteURL }}/recuperar" }).html,
  }
}
