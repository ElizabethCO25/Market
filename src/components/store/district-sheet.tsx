"use client"

/** Selector de distrito de entrega (en zona o fuera de zona). */

import { Check, MapPin } from "lucide-react"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { formatPEN } from "@/domain/money"
import { useIsDesktop } from "@/hooks/use-media-query"
import { cn } from "@/lib/utils"
import { usePreferences } from "@/stores/preferences"
import { useUI } from "@/stores/ui"
import { useStore } from "./store-provider"

export function DistrictSheet() {
  const open = useUI((s) => s.districtOpen)
  const setOpen = useUI((s) => s.setDistrictOpen)
  const districtSlug = usePreferences((s) => s.districtSlug)
  const setDistrict = usePreferences((s) => s.setDistrict)
  const { settings } = useStore()
  const desktop = useIsDesktop()

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side={desktop ? "right" : "bottom"} className={cn("gap-0", desktop ? "sm:max-w-[420px]" : "max-h-[92dvh] rounded-t-xl")}>
        <SheetHeader className="border-b border-border px-5 py-4">
          <SheetTitle className="text-headline-md">Elige tu distrito</SheetTitle>
          <SheetDescription>
            Envío en zona {formatPEN(settings.deliveryFeeCents)}. Gratis en pedidos desde {formatPEN(settings.freeShippingThresholdCents)}.
          </SheetDescription>
        </SheetHeader>
        <ul className="flex flex-col gap-2 overflow-y-auto p-5">
          {settings.districts.map((d) => {
            const selected = d.slug === districtSlug
            return (
              <li key={d.slug}>
                <button
                  type="button"
                  onClick={() => {
                    setDistrict(d.slug)
                    setOpen(false)
                  }}
                  aria-pressed={selected}
                  className={cn(
                    "flex min-h-14 w-full items-center justify-between gap-3 rounded-lg border px-4 text-left transition-colors duration-state-change",
                    selected ? "border-primary bg-accent/50" : "border-border bg-card hover:bg-muted",
                  )}
                >
                  <span className="flex items-center gap-3">
                    <MapPin className="size-5 text-verde-bosque" aria-hidden />
                    <span className="flex flex-col">
                      <span className="text-title-md">{d.name}</span>
                      <span className="text-body-sm text-muted-foreground">
                        {d.inZone ? `Envío ${formatPEN(settings.deliveryFeeCents)}` : `Costo referencial ${formatPEN(settings.outOfZoneFeeCents)}, sujeto a confirmación`}
                      </span>
                    </span>
                  </span>
                  {selected && <Check className="size-5 text-primary" aria-hidden />}
                </button>
              </li>
            )
          })}
        </ul>
      </SheetContent>
    </Sheet>
  )
}
