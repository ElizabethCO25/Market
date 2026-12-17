"use client"

/** Asistente de carga masiva de precios: plantilla, validación, vista previa, aplicar y revertir. Ver decisión 0011. */

import { Download, FileUp, TriangleAlert } from "lucide-react"
import { useRouter } from "next/navigation"
import { useRef, useState, useTransition } from "react"
import { toast } from "sonner"
import { Card } from "@/components/panel/filters"
import { FormAlert } from "@/components/forms/form-alert"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { formatPEN } from "@/domain/money"
import {
  applyPriceImportAction,
  revertPriceImportAction,
  validatePriceImportAction,
  type ImportPreview,
} from "@/server/actions/admin-products"

export function ImportWizard({ template }: { template: string }) {
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)
  const [pending, start] = useTransition()
  const [file, setFile] = useState<{ name: string; text: string } | null>(null)
  const [preview, setPreview] = useState<ImportPreview | null>(null)

  const download = () => {
    const url = URL.createObjectURL(new Blob(["\uFEFF" + template], { type: "text/csv;charset=utf-8" }))
    const a = document.createElement("a")
    a.href = url
    a.download = `precios-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="text-title-md">1. Sube el archivo de precios del día</h2>
          <p className="text-body-sm text-muted-foreground">
            CSV con columnas <code>slug;precio;precio_regular;disponible</code>. Descarga la plantilla con los precios actuales, edítala y súbela.
          </p>
        </div>
        <Button type="button" variant="outline" onClick={download}>
          <Download className="size-5" aria-hidden /> Descargar plantilla
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="secondary" onClick={() => fileRef.current?.click()}>
          <FileUp className="size-5" aria-hidden /> Elegir archivo CSV
        </Button>
        <span className="text-body-md text-muted-foreground">{file?.name ?? "Ningún archivo seleccionado"}</span>
        <input
          ref={fileRef}
          type="file"
          accept=".csv,text/csv"
          className="sr-only"
          aria-label="Archivo CSV de precios"
          onChange={async (e) => {
            const f = e.target.files?.[0]
            if (!f) return
            if (f.size > 200_000) return toast.error("El archivo pesa más de 200 KB.")
            const text = await f.text()
            setFile({ name: f.name, text })
            setPreview(null)
            start(async () => {
              const r = await validatePriceImportAction(f.name, text)
              if (!r.ok) return void toast.error(r.error)
              setPreview(r.data)
            })
          }}
        />
      </div>

      {pending && !preview && <p className="text-body-md text-muted-foreground">Validando…</p>}

      {preview && (
        <div className="flex flex-col gap-4 border-t border-border pt-4">
          <h2 className="text-title-md">2. Revisa los cambios</h2>
          {preview.errors.length > 0 ? (
            <FormAlert title={`El archivo tiene ${preview.errors.length} error(es). No se aplicó nada.`}>
              <ul className="list-disc pl-5">
                {preview.errors.slice(0, 20).map((e, i) => (
                  <li key={i}>
                    Fila {e.line}: {e.message}
                  </li>
                ))}
              </ul>
            </FormAlert>
          ) : (
            <FormAlert tone="success" title={`${preview.rows.length} precios listos para aplicar.`}>
              Revisa las advertencias antes de confirmar. Podrás revertir la importación desde el historial.
            </FormAlert>
          )}
          {preview.rows.length > 0 && (
            <div className="max-h-[420px] overflow-auto rounded-lg border border-border">
              <table className="w-full min-w-[560px] text-body-md">
                <thead className="sticky top-0 bg-muted">
                  <tr className="text-left text-label-sm text-muted-foreground">
                    <th className="px-3 py-2">Producto</th>
                    <th className="px-3 py-2">Antes</th>
                    <th className="px-3 py-2">Nuevo</th>
                    <th className="px-3 py-2">Regular</th>
                    <th className="px-3 py-2">Disponible</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {preview.rows.map((r) => (
                    <tr key={r.productId} className={r.warning ? "bg-kraft/30" : undefined}>
                      <td className="px-3 py-2">
                        {r.name}
                        {r.warning && (
                          <span className="flex items-center gap-1 text-body-sm text-foreground">
                            <TriangleAlert className="size-3.5" aria-hidden /> {r.warning}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-muted-foreground">{formatPEN(r.previousPriceCents)}</td>
                      <td className="px-3 py-2 font-semibold">{formatPEN(r.priceCents)}</td>
                      <td className="px-3 py-2">{r.compareAtPriceCents ? formatPEN(r.compareAtPriceCents) : "—"}</td>
                      <td className="px-3 py-2">{r.isAvailable === null ? "Sin cambio" : r.isAvailable ? "Sí" : "No"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {preview.importId && file && (
            <Button
              size="lg"
              className="self-start"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  const r = await applyPriceImportAction(preview.importId!, file.text)
                  if (!r.ok) return void toast.error(r.error)
                  toast.success(`${r.data.applied} precios aplicados en la tienda`)
                  setPreview(null)
                  setFile(null)
                  router.refresh()
                })
              }
            >
              {pending ? "Aplicando…" : `Aplicar ${preview.rows.length} precios`}
            </Button>
          )}
        </div>
      )}
    </Card>
  )
}

export function RevertButton({ importId }: { importId: string }) {
  const [pending, start] = useTransition()
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button size="sm" variant="outline" disabled={pending}>
          Revertir
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Revertir esta importación?</AlertDialogTitle>
          <AlertDialogDescription>
            Se restaura el precio anterior de cada producto. Los productos cuyo precio se cambió después no se tocan.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Volver</AlertDialogCancel>
          <AlertDialogAction
            onClick={() =>
              start(async () => {
                const r = await revertPriceImportAction(importId)
                if (!r.ok) return void toast.error(r.error)
                toast.success(`Revertidos ${r.data.reverted}${r.data.skipped ? ` · ${r.data.skipped} omitidos por cambios posteriores` : ""}`)
              })
            }
          >
            Revertir
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
