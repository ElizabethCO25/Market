/**
 * Genera las plantillas HTML de Supabase Auth desde src/emails.
 * Uso: npm run emails:build
 */
import { writeFileSync } from "node:fs"
import { resolve } from "node:path"
import { AUTH_TEMPLATE_FILES, renderAuthTemplates } from "../src/emails/auth"

const root = resolve(__dirname, "..")
const rendered = renderAuthTemplates()
for (const key of Object.keys(AUTH_TEMPLATE_FILES) as (keyof typeof AUTH_TEMPLATE_FILES)[]) {
  const target = resolve(root, AUTH_TEMPLATE_FILES[key])
  writeFileSync(target, rendered[key], "utf-8")
  console.info(`Escrito ${AUTH_TEMPLATE_FILES[key]}`)
}
