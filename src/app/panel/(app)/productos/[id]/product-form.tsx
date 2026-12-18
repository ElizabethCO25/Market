"use client"

/** Ficha de producto: datos, reglas de venta, precio, promoción, foto y visibilidad. */

import { CircleCheck, ImageUp } from "lucide-react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useRef, useState, useTransition } from "react"
import { toast } from "sonner"
import { Card } from "@/components/panel/filters"
import { centsToInput, inputClass, MiniField } from "@/components/panel/form-bits"
import { Button } from "@/components/ui/button"
import { formatPEN, parseSoles } from "@/domain/money"
import { discountedCents, discountLabel, discountPercent, MAX_DISCOUNT, parseDiscount } from "@/domain/promo"
import { detectPresentation, getPresentation, PRESENTATIONS, type PresentationId } from "@/domain/presentation"
import { formatGrams } from "@/domain/quantity"
import { assetPath } from "@/lib/asset"
import { cn } from "@/lib/utils"
import { saveProductAction, uploadProductImageAction, type ProductInput } from "@/server/actions/admin-products"

interface Existing {
  id: string
  name: string
  categoryId: string
  description: string
  origin: string
  sellMode: "KG" | "UNIT" | "BOTH"
  unitLabel: string
  unitShort: string
  minGrams: number
  stepGrams: number
  unitWeightGrams: number
  priceCents: number
  compareAtPriceCents: number | null
  promoLabel: string
  isAvailable: boolean
  isRecommended: boolean
  imageUrl: string
}

const MIN_OPTIONS = [
  { min: 250, step: 250, label: "250 g (¼ kg)" },
  { min: 500, step: 500, label: "500 g (½ kg)" },
  { min: 1000, step: 500, label: "1 kg" },
]

function safeCents(v: string): number | null {
  try {
    return parseSoles(v)
  } catch {
    return null
  }
}

export function ProductForm({ categories, product }: { categories: { id: string; name: string }[]; product: Existing | null }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const hasPromo = !!product?.compareAtPriceCents
  const [f, setF] = useState({
    name: product?.name ?? "",
    categoryId: product?.categoryId ?? categories[0]?.id ?? "",
    description: product?.description ?? "",
    origin: product?.origin ?? "",
    sellMode: product?.sellMode ?? ("BOTH" as Existing["sellMode"]),
    unitLabel: product?.unitLabel ?? "Por kilo",
    unitShort: product?.unitShort ?? "kg",
    minGrams: product?.minGrams ?? 500,
    stepGrams: product?.stepGrams ?? 500,
    unitWeightGrams: product?.unitWeightGrams ?? 0,
    price: centsToInput(hasPromo ? product!.compareAtPriceCents! : (product?.priceCents ?? 0)).replace(/^0,00$/, ""),
    promo: hasPromo,
    promoPct: hasPromo ? String(discountPercent(product!.compareAtPriceCents!, product!.priceCents)).replace(".", ",") : "",
    promoLabel: product?.promoLabel ?? "",
    isAvailable: product?.isAvailable ?? true,
    isRecommended: product?.isRecommended ?? false,
    imageUrl: product?.imageUrl ?? "",
  })
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((s) => ({ ...s, [k]: v }))
  const presentation = detectPresentation(f.sellMode, f.unitShort)
  const regular = safeCents(f.price)
  const pct = f.promo ? parseDiscount(f.promoPct) : null
  // El precio final de la promoción se calcula siempre sobre el precio base.
  const promoCents = pct !== null && regular ? discountedCents(regular, pct) : null
  const shown = promoCents ?? regular
  const setPct = (v: string) =>
    setF((s) => {
      const next = parseDiscount(v)
      // La etiqueta sigue al porcentaje mientras no se haya escrito una propia.
      const auto = !s.promoLabel || /^\d+(,\d)? % OFF$/.test(s.promoLabel)
      return { ...s, promoPct: v, promoLabel: auto && next !== null ? discountLabel(next) : s.promoLabel }
    })

  const submit = () =>
    start(async () => {
      if (f.promo && promoCents === null) {
        toast.error(`Escribe un descuento entre 1 y ${MAX_DISCOUNT} %.`)
        return
      }
      const { promoPct: _pct, ...rest } = f
      const input: ProductInput = { ...rest, id: product?.id, promoPrice: promoCents !== null ? centsToInput(promoCents) : "" }
      const r = await saveProductAction(input)
      if (!r.ok) {
        toast.error(r.error)
        return
      }
      toast.success(product ? "Producto actualizado" : "Producto publicado en la tienda")
      router.push("/panel/productos")
    })

  return (
    <form
      className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <div className="flex flex-col gap-5">
        <Card className="flex flex-col gap-4 p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-title-md">1. Información del producto</h2>
            <span className="text-body-sm text-muted-foreground">Campos obligatorios *</span>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <MiniField label="Nombre del producto *" id="p-name">
              <input id="p-name" className={inputClass} maxLength={80} value={f.name} onChange={(e) => set("name", e.target.value)} required />
            </MiniField>
            <MiniField label="Categoría *" id="p-cat">
              <select id="p-cat" className={inputClass} value={f.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </MiniField>
          </div>
          <MiniField label="Nota de calidad (visible en la tienda) *" id="p-desc">
            <textarea id="p-desc" className={`${inputClass} h-24 py-2`} maxLength={400} value={f.description} onChange={(e) => set("description", e.target.value)} />
          </MiniField>
          <MiniField label="Origen (opcional)" id="p-origin">
            <input id="p-origin" className={inputClass} maxLength={80} placeholder="Ej. Huaura, Lima" value={f.origin} onChange={(e) => set("origin", e.target.value)} />
          </MiniField>
        </Card>

        <Card className="flex flex-col gap-4 p-5">
          <h2 className="text-title-md">2. Reglas de venta y precio</h2>
          <p className="-mt-3 text-body-sm text-muted-foreground">Elige la presentación: por kilo (desde gramos), por unidad, por atado o por paquete de peso fijo.</p>
          <div className="grid gap-4 md:grid-cols-2">
            <MiniField label="Presentación *" id="p-mode">
              <select
                id="p-mode"
                className={inputClass}
                value={presentation}
                onChange={(e) => {
                  const p = getPresentation(e.target.value as PresentationId)
                  setF((s) => ({ ...s, sellMode: p.sellMode, unitShort: p.unitShort, unitLabel: p.unitLabel(s.unitWeightGrams) }))
                }}
              >
                {PRESENTATIONS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </MiniField>
            <MiniField label="Cantidad mínima y paso *" id="p-min">
              <select
                id="p-min"
                className={inputClass}
                disabled={f.sellMode === "UNIT"}
                value={f.minGrams}
                onChange={(e) => {
                  const o = MIN_OPTIONS.find((m) => m.min === Number(e.target.value))!
                  setF((s) => ({ ...s, minGrams: o.min, stepGrams: o.step }))
                }}
              >
                {MIN_OPTIONS.map((o) => (
                  <option key={o.min} value={o.min}>
                    {o.label}
                  </option>
                ))}
              </select>
            </MiniField>
            <MiniField label="Etiqueta de unidad" id="p-unit">
              <input id="p-unit" className={inputClass} maxLength={30} value={f.unitLabel} onChange={(e) => set("unitLabel", e.target.value)} />
            </MiniField>
            <MiniField label="Unidad corta (kg, und, atado)" id="p-unit-short">
              <input id="p-unit-short" className={inputClass} maxLength={10} value={f.unitShort} onChange={(e) => set("unitShort", e.target.value)} />
            </MiniField>
            <MiniField label={presentation === "paquete" ? "Gramos del paquete *" : presentation === "atado" ? "Peso aprox. por atado (g)" : "Peso aprox. por unidad (g)"} id="p-weight">
              <input
                id="p-weight"
                className={inputClass}
                inputMode="numeric"
                value={f.unitWeightGrams || ""}
                onChange={(e) => {
                  const grams = Number(e.target.value.replace(/\D/g, "")) || 0
                  setF((s) => ({ ...s, unitWeightGrams: grams, ...(presentation === "paquete" ? { unitLabel: getPresentation("paquete").unitLabel(grams) } : {}) }))
                }}
              />
            </MiniField>
            <MiniField label="Precio base (S/) *" id="p-price">
              <input id="p-price" className={inputClass} inputMode="decimal" placeholder="11,90" value={f.price} onChange={(e) => set("price", e.target.value)} />
            </MiniField>
            <MiniField label="Disponibilidad inicial" id="p-avail">
              <select id="p-avail" className={inputClass} value={f.isAvailable ? "1" : "0"} onChange={(e) => set("isAvailable", e.target.value === "1")}>
                <option value="1">Disponible en tienda</option>
                <option value="0">Agotado</option>
              </select>
            </MiniField>
            <label className="flex min-h-11 items-center gap-3 self-end text-body-md">
              <input type="checkbox" className="size-5 accent-primary" checked={f.isRecommended} onChange={(e) => set("isRecommended", e.target.checked)} />
              Mostrar en &ldquo;Recomendados&rdquo;
            </label>
          </div>
        </Card>

        <Card className="flex flex-col gap-4 p-5" >
          <h2 id="promocion" className="scroll-mt-28 text-title-md">3. Promoción semanal (opcional)</h2>
          <p className="-mt-3 text-body-sm text-muted-foreground">Destaca el producto en la sección Ofertas de la tienda hasta el cierre del viernes.</p>
          <button
            type="button"
            aria-pressed={f.promo}
            onClick={() => set("promo", !f.promo)}
            className={cn(
              "inline-flex min-h-11 w-fit items-center gap-2 rounded-full border px-4 text-label-lg",
              f.promo ? "border-primary bg-verde-suave/30 text-verde-bosque" : "border-border",
            )}
          >
            <CircleCheck className="size-5" aria-hidden /> {f.promo ? "Incluido en Ofertas" : "Incluir en Ofertas"}
          </button>
          {f.promo && (
            <div className="grid gap-4 md:grid-cols-3">
              <MiniField label="Descuento (%)" id="p-promo-pct">
                <input id="p-promo-pct" className={inputClass} inputMode="decimal" placeholder="15" value={f.promoPct} onChange={(e) => setPct(e.target.value)} />
              </MiniField>
              <div className="flex flex-col gap-1.5">
                <span className="text-label-sm text-muted-foreground">Precio final</span>
                <output htmlFor="p-promo-pct p-price" aria-live="polite" className="flex min-h-11 items-center gap-2 rounded-md bg-verde-suave/30 px-3 text-title-md text-verde-bosque tabular-nums">
                  {promoCents !== null ? formatPEN(promoCents) : "—"}
                  {promoCents !== null && regular ? <s className="text-body-sm font-normal text-muted-foreground">{formatPEN(regular)}</s> : null}
                </output>
              </div>
              <MiniField label="Etiqueta en tienda" id="p-promo-label">
                <input id="p-promo-label" className={inputClass} maxLength={24} placeholder="15 % OFF" value={f.promoLabel} onChange={(e) => set("promoLabel", e.target.value)} />
              </MiniField>
              <p className="text-body-sm text-muted-foreground md:col-span-3">
                El precio final se calcula sobre el precio base{regular ? ` (${formatPEN(regular)})` : ""} y se actualiza si cambias el precio base.
              </p>
            </div>
          )}
        </Card>
      </div>

      <div className="flex flex-col gap-5 xl:sticky xl:top-24">
        <Card className="flex flex-col gap-3 p-5">
          <h2 className="text-title-md">4. Imagen del producto</h2>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="flex flex-col items-center gap-2 rounded-xl border-2 border-dashed border-border p-5 text-center hover:bg-muted/50"
          >
            {f.imageUrl ? (
              <span className="relative size-28 overflow-hidden rounded-lg bg-muted">
                <Image src={assetPath(f.imageUrl)} alt="" fill sizes="112px" className="object-contain" />
              </span>
            ) : (
              <ImageUp className="size-10 text-muted-foreground" aria-hidden />
            )}
            <span className="text-label-lg text-verde-bosque">{uploading ? "Subiendo…" : "Cambiar o subir imagen"}</span>
            <span className="text-body-sm text-muted-foreground">JPG, PNG o WebP · máx. 2 MB · fondo limpio</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            aria-label="Subir imagen del producto"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              if (!file) return
              setUploading(true)
              const fd = new FormData()
              fd.append("file", file)
              const r = await uploadProductImageAction(fd)
              setUploading(false)
              if (!r.ok) return toast.error(r.error)
              set("imageUrl", r.data.url)
            }}
          />
        </Card>

        <Card className="flex flex-col gap-3 p-5">
          <div className="flex items-center justify-between">
            <p className="text-label-sm text-muted-foreground">Vista previa en tienda</p>
            {f.promo && f.promoLabel && <span className="rounded-full bg-kraft/60 px-2 text-label-sm">{f.promoLabel}</span>}
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-border p-3">
            <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-muted">
              {f.imageUrl && <Image src={assetPath(f.imageUrl)} alt="" fill sizes="56px" className="object-contain" />}
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-title-md">{f.name || "Nombre del producto"}</span>
              <span className="text-body-sm text-muted-foreground">
                {f.sellMode !== "UNIT" ? `Mín. ${formatGrams(f.minGrams)}` : f.unitLabel}
                {f.unitWeightGrams > 0 ? ` · ~${f.unitWeightGrams} g/ud` : ""}
              </span>
              <span className="text-label-lg text-verde-bosque">
                {shown ? `${formatPEN(shown)} / ${f.unitShort}` : "S/ —"}{" "}
                {promoCents && regular ? <s className="text-body-sm text-muted-foreground">{formatPEN(regular)}</s> : null}
              </span>
            </span>
          </div>
        </Card>
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Guardando…" : product ? "Guardar cambios" : "Guardar y publicar producto"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => router.push("/panel/productos")}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
