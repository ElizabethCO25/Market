/** Texto legal con formato mínimo: párrafos, subtítulos ("## "), viñetas ("- ") y enlaces https. */

import { brand, formatPhone } from "@/config/brand"

/** Reemplaza los marcadores {{...}} con los datos de marca configurables por entorno. */
export function fillLegalTokens(text: string): string {
  const site = brand.siteUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")
  const values: Record<string, string> = {
    marca: brand.name,
    razon_social: brand.legalName,
    ruc: brand.ruc,
    domicilio: brand.legalAddress,
    correo: brand.email,
    whatsapp: formatPhone(brand.whatsappNumber),
    sitio: site,
  }
  return text.replace(/\{\{(\w+)\}\}/g, (match, key: string) => values[key] ?? match)
}

/** Convierte las URL https del texto en enlaces. */
function Linkify({ text }: { text: string }) {
  const parts = text.split(/(https:\/\/[^\s)]+[^\s).,;:])/g)
  return parts.map((part, i) =>
    part.startsWith("https://") ? (
      <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="break-words text-primary underline underline-offset-4">
        {part}
      </a>
    ) : (
      part
    ),
  )
}

export function LegalBody({ body }: { body: string }) {
  const blocks = fillLegalTokens(body).split("\n\n")
  return (
    <div className="flex flex-col gap-3 text-body-md text-foreground/90">
      {blocks.map((block, i) => {
        if (block.startsWith("## ")) {
          return (
            <h3 key={i} className="mt-2 text-title-md text-foreground">
              {block.slice(3)}
            </h3>
          )
        }
        const lines = block.split("\n")
        const items = lines.filter((l) => l.startsWith("- "))
        const intro = lines.filter((l) => !l.startsWith("- "))
        if (items.length === 0) {
          return (
            <p key={i}>
              <Linkify text={block} />
            </p>
          )
        }
        return (
          <div key={i} className="flex flex-col gap-2">
            {intro.map((l, j) => (
              <p key={j}>
                <Linkify text={l} />
              </p>
            ))}
            <ul className="flex list-disc flex-col gap-1.5 pl-5">
              {items.map((l, j) => (
                <li key={j}>
                  <Linkify text={l.slice(2)} />
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </div>
  )
}
