"use client"

/** Configuración → foto de fondo de las pantallas de acceso (tienda y panel). Se reduce en el navegador antes de subirla. */

import { ImageUp, RotateCcw } from "lucide-react"
import { useRef, useState, useTransition } from "react"
import { toast } from "sonner"
import { loginImageSrc } from "@/components/account/auth-backdrop"
import { Button } from "@/components/ui/button"
import { resetLoginImageAction, uploadLoginImageAction } from "@/server/actions/admin-ops"

const MAX_SIDE = 2000
const MAX_BYTES = 2 * 1024 * 1024

/** Redimensiona a un máximo de 2000 px y la convierte a WebP para que pese menos de 2 MB. */
async function shrink(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  for (const q of [0.85, 0.75, 0.6]) {
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", q))
    if (blob && blob.size <= MAX_BYTES) return new File([blob], "acceso.webp", { type: "image/webp" })
  }
  throw new Error("La imagen sigue pesando más de 2 MB. Prueba con otra foto.")
}

export function LoginImageForm({ current }: { current: string | null }) {
  const [url, setUrl] = useState(current)
  const [pending, start] = useTransition()
  const fileRef = useRef<HTMLInputElement>(null)

  return (
    <div className="flex flex-col gap-4">
      <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-border bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={loginImageSrc(url)} alt="Foto actual de las pantallas de acceso" className="size-full object-cover" />
        <span className="absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1 text-label-sm text-primary">{url ? "Foto personalizada" : "Foto por defecto"}</span>
      </div>
      <p className="text-body-sm text-muted-foreground">
        Se usa de fondo en Iniciar sesión, Crear cuenta, Recuperar contraseña y el ingreso al panel, en desktop y móvil. Usa una foto horizontal
        (ideal 1600 × 900 px o más); el centro de la foto es lo que se ve en el celular.
      </p>
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        aria-label="Elegir foto de fondo"
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ""
          if (!file) return
          start(async () => {
            try {
              const fd = new FormData()
              fd.set("file", await shrink(file))
              const r = await uploadLoginImageAction(fd)
              if (!r.ok) return void toast.error(r.error)
              setUrl(r.data.url)
              toast.success("Foto de acceso actualizada")
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "No pudimos procesar la imagen.")
            }
          })
        }}
      />
      <div className="flex flex-wrap gap-2">
        <Button type="button" disabled={pending} onClick={() => fileRef.current?.click()}>
          <ImageUp aria-hidden /> {pending ? "Subiendo…" : "Cambiar foto"}
        </Button>
        {url && (
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const r = await resetLoginImageAction()
                if (!r.ok) return void toast.error(r.error)
                setUrl(null)
                toast.success("Se restauró la foto por defecto")
              })
            }
          >
            <RotateCcw aria-hidden /> Usar la foto por defecto
          </Button>
        )}
      </div>
    </div>
  )
}
