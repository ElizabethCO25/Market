"use client"

/** Bienvenida de 4 pasos para la primera visita (cómo funciona y elección de distrito). */

import { ArrowRight, Clock, Home, Truck, Wallet, type LucideIcon } from "lucide-react"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { formatPEN } from "@/domain/money"
import { cutoffLabel, weekdayName } from "@/domain/schedule"
import { useMounted } from "@/hooks/use-mounted"
import { cn } from "@/lib/utils"
import { usePreferences } from "@/stores/preferences"
import { useUI } from "@/stores/ui"
import { useStore } from "./store-provider"

interface Step {
  icon: LucideIcon
  eyebrow: string
  title: string
  desc: string
  cards: [string, string][]
}

/** Bienvenida en 4 pasos (pantallas 0.1–0.4). Se muestra en la primera visita y desde "¿Cómo funciona?". */
export function WelcomeDialog() {
  const mounted = useMounted()
  const welcomeSeen = usePreferences((s) => s.welcomeSeen)
  const markWelcomeSeen = usePreferences((s) => s.markWelcomeSeen)
  const open = useUI((s) => s.welcomeOpen)
  const setOpen = useUI((s) => s.setWelcomeOpen)
  const { settings } = useStore()
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (mounted && !welcomeSeen) setOpen(true)
  }, [mounted, welcomeSeen, setOpen])

  const cutoff = cutoffLabel(settings)
  const steps: Step[] = [
    {
      icon: Clock,
      eyebrow: "Paso 1 de 4 · Cortes semanales",
      title: `Pide hasta el ${weekdayName(settings.cutoffWeekday)} a la medianoche`,
      desc: `Actualizamos precios cada semana. Cerramos pedidos el ${cutoff} h para comprar fresco el sábado directamente para ti.`,
      cards: [
        ["Cierre semanal", `${cutoff.charAt(0).toUpperCase()}${cutoff.slice(1)} h`],
        ["Compra fresca", "Sábado temprano"],
      ],
    },
    {
      icon: Truck,
      eyebrow: "Paso 2 de 4 · Mínimos y envío gratis",
      title: "Compra desde 500 g o 1 unidad",
      desc: `Arma tu canasta desde ${formatPEN(settings.minOrderCents)} de pedido mínimo. El envío estándar cuesta ${formatPEN(settings.deliveryFeeCents)} y es gratis desde ${formatPEN(settings.freeShippingThresholdCents)}.`,
      cards: [
        ["Pedido mínimo", formatPEN(settings.minOrderCents)],
        ["Envío gratis", `Desde ${formatPEN(settings.freeShippingThresholdCents)}`],
      ],
    },
    {
      icon: Wallet,
      eyebrow: "Paso 3 de 4 · Pagos claros",
      title: `Confirma con el ${settings.advancePercent} % de adelanto`,
      desc: `Al registrar tu pedido te escribimos por WhatsApp para coordinar el ${settings.advancePercent} % de adelanto. El resto lo pagas al recibir, según el peso real.`,
      cards: [
        ["Para confirmar", `${settings.advancePercent} % adelanto`],
        ["Al recibir", `${100 - settings.advancePercent} % restante`],
      ],
    },
    {
      icon: Home,
      eyebrow: "Paso 4 de 4 · Entrega los domingos",
      title: `En tu puerta de ${settings.deliveryWindow.replace(/^0/, "").replace("–", " a ")} h`,
      desc: `Repartimos los ${weekdayName(settings.deliveryWeekday)}s en 6 distritos de Lima, o programa tu Pedido fijo semanal sin preocuparte.`,
      cards: [
        ["Día de entrega", `${weekdayName(settings.deliveryWeekday).replace(/^./, (c) => c.toUpperCase())}s`],
        ["Opción semanal", "Pedido fijo"],
      ],
    },
  ]
  const step = steps[index]
  const Icon = step.icon
  const last = index === steps.length - 1

  function close() {
    markWelcomeSeen()
    setOpen(false)
    setIndex(0)
  }

  return (
    <Dialog open={open} onOpenChange={(o) => (o ? setOpen(true) : close())}>
      <DialogContent showCloseButton={false} className="gap-0 overflow-hidden rounded-xl p-0 sm:max-w-[448px]">
        <div className="flex items-center justify-between px-6 pt-5">
          <div className="flex gap-1.5" aria-hidden>
            {steps.map((_, i) => (
              <span key={i} className={cn("h-2 rounded-full transition-all", i === index ? "w-6 bg-primary" : "w-2 bg-border")} />
            ))}
          </div>
          <Button variant="ghost" size="sm" onClick={close}>
            Saltar
          </Button>
        </div>
        <div className="flex flex-col gap-3 px-6 pt-4 pb-6">
          <span className="flex size-14 items-center justify-center rounded-lg bg-accent text-primary">
            <Icon className="size-6" aria-hidden />
          </span>
          <p className="text-label-sm text-primary">{step.eyebrow}</p>
          <DialogTitle className="font-display text-headline-lg">{step.title}</DialogTitle>
          <DialogDescription className="text-body-md text-muted-foreground">{step.desc}</DialogDescription>
          <div className="grid grid-cols-2 gap-3 pt-1">
            {step.cards.map(([k, v]) => (
              <div key={k} className="rounded-lg border border-border bg-surface-low p-3">
                <span className="block text-label-sm text-muted-foreground">{k}</span>
                <span className="text-title-md">{v}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="flex gap-3 border-t border-border px-6 py-4">
          {index > 0 && (
            <Button variant="outline" className="flex-1" onClick={() => setIndex((i) => i - 1)}>
              Anterior
            </Button>
          )}
          <Button className="flex-1" size="lg" onClick={() => (last ? close() : setIndex((i) => i + 1))}>
            {last ? "Empezar a comprar" : "Siguiente"}
            {!last && <ArrowRight />}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
