/** Recorta el PNG sin fondo a la silueta, lo centra en 640x640 transparente y lo comprime. Uso: node scripts/fotos/recortar.mjs <entrada> <salida> */
import sharp from "sharp"
import fs from "node:fs"
const [dir, out] = process.argv.slice(2)
fs.mkdirSync(out, { recursive: true })
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".png"))) {
  const trimmed = await sharp(`${dir}/${f}`).trim({ threshold: 10 }).toBuffer()
  await sharp(trimmed)
    .resize(600, 600, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .extend({ top: 20, bottom: 20, left: 20, right: 20, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9, palette: true, quality: 90, effort: 10 })
    .toFile(`${out}/${f}`)
}
