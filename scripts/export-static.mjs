// Arma una vista previa estática (modo demo) a partir de `next build` con STATIC_EXPORT=1.
// Uso: STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/Market npm run build && node scripts/export-static.mjs
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs"
import { dirname, join, relative } from "node:path"

const root = process.cwd()
const app = join(root, ".next/server/app")
const out = join(root, "out")
rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) {
      if (!name.endsWith(".segments")) walk(full)
      continue
    }
    const rel = relative(app, full).replace(/\\/g, "/")
    if (rel.startsWith("(") || rel.startsWith("_global-error")) continue
    if (rel.endsWith(".html")) {
      const route = rel.replace(/\.html$/, "")
      const target =
        route === "index" ? "index.html" : route === "_not-found" ? "404.html" : `${route}/index.html`
      mkdirSync(dirname(join(out, target)), { recursive: true })
      cpSync(full, join(out, target))
    } else if (rel.endsWith(".png.body") || rel.endsWith(".webmanifest.body")) {
      cpSync(full, join(out, rel.replace(/\.body$/, "")))
    }
  }
}

walk(app)
cpSync(join(root, ".next/static"), join(out, "_next/static"), { recursive: true })
if (existsSync(join(root, "public"))) cpSync(join(root, "public"), out, { recursive: true })
writeFileSync(join(out, ".nojekyll"), "")
console.log("Vista previa estática lista en ./out")
