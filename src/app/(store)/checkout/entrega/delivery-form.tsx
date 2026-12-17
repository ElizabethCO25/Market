"use client"

/** Paso 1 del checkout: distrito, dirección, referencia y contacto de entrega. */

import { CalendarDays, CircleAlert, CircleCheck } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { PageSkeleton, RequireAuth } from "@/components/account/require-auth"
import { StickyAction } from "@/components/layout/sticky-action"
import { CheckoutHeader } from "@/components/checkout/checkout-header"
import { EmptyCheckout } from "@/components/checkout/empty-checkout"
import { describedBy, Field } from "@/components/forms/field"
import { useStore } from "@/components/store/store-provider"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { formatPEN } from "@/domain/money"
import { formatLimaDate, nextDeliveryDate } from "@/domain/schedule"
import { fieldErrors, placeOrderSchema } from "@/features/schemas"
import { useAddresses } from "@/features/gateway/provider"
import type { AddressDTO, Viewer } from "@/features/types"
import { useCartSummary } from "@/hooks/use-cart-summary"
import { cn } from "@/lib/utils"
import { useCheckout, type DeliveryDetails } from "@/stores/checkout"
import { usePreferences } from "@/stores/preferences"

export function DeliveryPage() {
  return <RequireAuth>{(viewer) => <DeliveryLoader viewer={viewer} />}</RequireAuth>
}

function DeliveryLoader({ viewer }: { viewer: Viewer }) {
  const { data: addresses, isPending } = useAddresses()
  const summary = useCartSummary()
  if (!summary.mounted || isPending) return <PageSkeleton />
  if (summary.count === 0) return <EmptyCheckout />
  return <DeliveryForm viewer={viewer} addresses={addresses ?? []} />
}

function DeliveryForm({ viewer, addresses }: { viewer: Viewer; addresses: AddressDTO[] }) {
  const router = useRouter()
  const { settings } = useStore()
  const saved = useCheckout((s) => s.delivery)
  const setDelivery = useCheckout((s) => s.setDelivery)
  const preferredDistrict = usePreferences((s) => s.districtSlug)
  const setDistrict = usePreferences((s) => s.setDistrict)
  const def = addresses.find((a) => a.isDefault) ?? addresses[0]

  const [form, setForm] = useState<DeliveryDetails>(
    () =>
      saved ?? {
        districtSlug: def?.districtSlug ?? preferredDistrict ?? "",
        addressLine: def?.line1 ?? "",
        addressReference: def?.reference ?? "",
        contactName: viewer.fullName ?? "",
        contactPhone: viewer.phone ?? "",
        notes: "",
        saveAddress: addresses.length === 0,
      },
  )
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = <K extends keyof DeliveryDetails>(key: K, value: DeliveryDetails[K]) => setForm((f) => ({ ...f, [key]: value }))
  const district = settings.districts.find((d) => d.slug === form.districtSlug)
  const delivery = nextDeliveryDate(new Date(), settings)

  const pickAddress = (a: AddressDTO) =>
    setForm((f) => ({ ...f, districtSlug: a.districtSlug, addressLine: a.line1, addressReference: a.reference ?? "", saveAddress: false }))

  return (
    <form
      className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-6 pb-28 sm:px-6 lg:px-8 lg:py-10 lg:pb-10"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        const parsed = placeOrderSchema
          .pick({ districtSlug: true, addressLine: true, addressReference: true, contactName: true, contactPhone: true, notes: true })
          .safeParse(form)
        if (!parsed.success) {
          setErrors(fieldErrors(parsed.error))
          document.querySelector<HTMLElement>("[aria-invalid=true]")?.focus()
          return
        }
        setErrors({})
        setDelivery({ ...form, ...parsed.data })
        setDistrict(form.districtSlug)
        router.push("/checkout/resumen")
      }}
    >
      <CheckoutHeader step={1} title="Entrega" backHref="/" backLabel="Seguir comprando" />

      <div className="flex items-start gap-3 rounded-xl bg-accent p-4 text-accent-foreground">
        <CalendarDays className="mt-0.5 size-5 shrink-0" aria-hidden />
        <div>
          <p className="text-title-md">Entrega el {formatLimaDate(delivery)}</p>
          <p className="text-body-md">Ventana de reparto entre {settings.deliveryWindow.replace("–", " y ")} h.</p>
        </div>
      </div>

      {addresses.length > 0 && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-label-lg">Tus direcciones</legend>
          <div className="flex flex-col gap-2">
            {addresses.map((a) => {
              const active = a.line1 === form.addressLine && a.districtSlug === form.districtSlug
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => pickAddress(a)}
                  aria-pressed={active}
                  className={cn(
                    "flex min-h-14 flex-col items-start rounded-lg border bg-card px-4 py-3 text-left transition-colors",
                    active ? "border-primary ring-1 ring-primary" : "border-border hover:border-outline",
                  )}
                >
                  <span className="text-label-lg">{a.label ?? settings.districts.find((d) => d.slug === a.districtSlug)?.name}</span>
                  <span className="text-body-sm text-muted-foreground">{a.line1}</span>
                </button>
              )
            })}
          </div>
        </fieldset>
      )}

      <fieldset className="flex flex-col gap-3" aria-describedby={errors.districtSlug ? "district-error" : "district-hint"}>
        <legend className="mb-2 text-label-lg">Distrito</legend>
        <div className="flex flex-wrap gap-2" role="radiogroup">
          {settings.districts.map((d) => (
            <button
              key={d.slug}
              type="button"
              role="radio"
              aria-checked={form.districtSlug === d.slug}
              onClick={() => set("districtSlug", d.slug)}
              className={cn(
                "min-h-11 rounded-full border px-4 text-label-lg transition-colors",
                form.districtSlug === d.slug
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card hover:border-outline",
              )}
            >
              {d.name}
            </button>
          ))}
        </div>
        {errors.districtSlug ? (
          <p id="district-error" role="alert" className="text-body-sm text-destructive">{errors.districtSlug}</p>
        ) : district ? (
          <p id="district-hint" className={cn("flex items-start gap-2 text-body-sm", district.inZone ? "text-primary" : "text-warning")}>
            {district.inZone ? <CircleCheck className="mt-px size-4 shrink-0" aria-hidden /> : <CircleAlert className="mt-px size-4 shrink-0" aria-hidden />}
            {district.inZone
              ? `Entrega en tu zona · ${formatPEN(settings.deliveryFeeCents)} en pedidos menores a ${formatPEN(settings.freeShippingThresholdCents)}. Gratis desde ${formatPEN(settings.freeShippingThresholdCents)}.`
              : `Fuera de zona: delivery de ${formatPEN(settings.outOfZoneFeeCents)}. Confirmaremos la cobertura por WhatsApp antes del adelanto.`}
          </p>
        ) : null}
      </fieldset>

      <Field id="addressLine" label="Dirección" hint="Ingresa tu calle y número para coordinar la entrega." error={errors.addressLine}>
        <Input {...describedBy("addressLine", errors.addressLine, true)} autoComplete="street-address" placeholder="Calle, número y departamento" value={form.addressLine} onChange={(e) => set("addressLine", e.target.value)} />
      </Field>
      <Field id="addressReference" label="Referencia" hint="Ayuda al repartidor a ubicarte más rápido el domingo." error={errors.addressReference}>
        <Input {...describedBy("addressReference", errors.addressReference, true)} placeholder="Ej. frente al parque o color de puerta" value={form.addressReference} onChange={(e) => set("addressReference", e.target.value)} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="contactName" label="¿Quién recibe?" error={errors.contactName}>
          <Input {...describedBy("contactName", errors.contactName)} autoComplete="name" placeholder="Nombre y apellido" value={form.contactName} onChange={(e) => set("contactName", e.target.value)} />
        </Field>
        <Field id="contactPhone" label="Celular de contacto" error={errors.contactPhone}>
          <Input {...describedBy("contactPhone", errors.contactPhone)} type="tel" inputMode="tel" autoComplete="tel-national" placeholder="999 000 111" value={form.contactPhone} onChange={(e) => set("contactPhone", e.target.value)} />
        </Field>
      </div>

      <Field id="notes" label={<>Notas para tu pedido <span className="font-normal text-muted-foreground">(opcional)</span></>} error={errors.notes}>
        <Textarea {...describedBy("notes", errors.notes)} rows={2} placeholder="Ej. paltas para comer el lunes" value={form.notes} onChange={(e) => set("notes", e.target.value)} />
      </Field>

      <label className="flex items-center gap-3 text-body-md">
        <Checkbox checked={form.saveAddress} onCheckedChange={(v) => set("saveAddress", v === true)} />
        Guardar esta dirección en mi perfil
      </label>

      <StickyAction>
        <Button type="submit" size="lg" className="w-full">
          Revisar resumen
        </Button>
      </StickyAction>
    </form>
  )
}
