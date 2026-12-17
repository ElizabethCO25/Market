"use client"

/** Invitar amigos: código personal, compartir por WhatsApp y estado de las invitaciones. */

import { CircleCheck, Copy, Gift, Share2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { PageSkeleton, RequireAuth } from "@/components/account/require-auth"
import { FormAlert } from "@/components/forms/form-alert"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { brand, whatsappShareUrl } from "@/config/brand"
import { formatPEN } from "@/domain/money"
import { formatLimaDate } from "@/domain/schedule"
import { useGateway, useReferrals, useRefreshAccount } from "@/features/gateway/provider"

export function InvitePage() {
  return <RequireAuth>{() => <Invite />}</RequireAuth>
}

function Invite() {
  const gateway = useGateway()
  const refresh = useRefreshAccount()
  const { data, isPending } = useReferrals()
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [applied, setApplied] = useState(false)
  if (isPending || !data) return <PageSkeleton />
  const reward = formatPEN(data.rewardCents)
  const total = data.credits.incidents + data.credits.referrals
  const shareUrl = `${typeof window !== "undefined" ? window.location.origin : brand.siteUrl}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/registro?codigo=${encodeURIComponent(data.code)}`
  const shareText = `Te regalo ${reward} para tu primera compra de frutas y verduras en ${brand.name}. Usa mi código ${data.code}: ${shareUrl}`
  const active = data.invitees.filter((i) => i.status === "activo").length

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <PageHeader title="Invitar amigos" description={`Gana ${reward} por cada referido`} backHref="/perfil" />

      <section className="flex flex-col gap-4 rounded-xl bg-primary p-5 text-primary-foreground shadow-card">
        <div className="flex items-start gap-3">
          <Gift className="mt-0.5 size-6 shrink-0" aria-hidden />
          <div>
            <p className="text-label-sm uppercase opacity-80">Programa de referidos</p>
            <h2 className="text-headline-md">
              Regala <span className="whitespace-nowrap">{reward}</span> y recibe <span className="whitespace-nowrap">{reward}</span>
            </h2>
            <p className="mt-1 text-body-md opacity-90">
              Cuando un amigo se registra con tu código, recibe {reward} de saldo a favor. Tú recibes {reward} cuando registra su primer
              pedido.
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2 rounded-lg bg-primary-foreground/10 p-4">
          <span className="text-body-sm opacity-80">Tu código personal</span>
          <span className="font-mono text-headline-lg tracking-wider">{data.code}</span>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <Button
            variant="secondary"
            size="lg"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(data.code)
                toast.success("Código copiado")
              } catch {
                toast.error("No pudimos copiar. Selecciona el código y cópialo.")
              }
            }}
          >
            <Copy className="size-5" aria-hidden /> Copiar
          </Button>
          <Button asChild variant="whatsapp" size="lg">
            <a href={whatsappShareUrl(shareText)} target="_blank" rel="noopener noreferrer">
              <Share2 className="size-5" aria-hidden /> Compartir por WhatsApp
            </a>
          </Button>
        </div>
      </section>

      <section className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 shadow-card">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-title-md">Saldo a favor disponible</h2>
          <span className="text-headline-lg text-primary tabular-nums">{formatPEN(total)}</span>
        </div>
        <p className="text-body-sm text-muted-foreground">
          {active} {active === 1 ? "invitado activo" : "invitados activos"} · Se descuenta automáticamente en tu próximo resumen de pedido.
        </p>
        {data.invitees.length > 0 && (
          <ul className="divide-y divide-border">
            {data.invitees.map((i) => (
              <li key={`${i.name}-${i.joinedAt}`} className="flex items-center justify-between gap-3 py-3">
                <div className="flex flex-col">
                  <span className="text-body-md">{i.name}</span>
                  <span className="text-body-sm text-muted-foreground">Registro {formatLimaDate(new Date(i.joinedAt)).replace(/^\S+ /, "")}</span>
                </div>
                <span className={i.status === "activo" ? "text-label-lg text-primary" : "text-body-sm text-muted-foreground"}>
                  {i.status === "activo" ? `+ ${formatPEN(i.rewardCents)}` : "Pendiente de su primer pedido"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {!data.usedCode && !applied ? (
        <section className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 shadow-card">
          <h2 className="text-title-md">¿Te invitaron a {brand.name}?</h2>
          <p className="text-body-md text-muted-foreground">Si aún no ingresaste el código de tu amigo, aplícalo aquí para recibir {reward}.</p>
          <form
            className="flex gap-2"
            onSubmit={async (e) => {
              e.preventDefault()
              setError(null)
              const r = await gateway.applyInviteCode(code)
              if (!r.ok) return setError(r.error)
              setApplied(true)
              await refresh()
            }}
          >
            <Input aria-label="Código de invitación" className="uppercase" placeholder="Ej. MKT-SOFIA15" value={code} onChange={(e) => setCode(e.target.value)} />
            <Button type="submit" size="lg" disabled={!code.trim()}>
              Aplicar
            </Button>
          </form>
          {error && <FormAlert>{error}</FormAlert>}
        </section>
      ) : (
        <p className="flex items-center gap-2 rounded-xl bg-accent p-4 text-body-md text-accent-foreground" role="status">
          <CircleCheck className="size-5 shrink-0" aria-hidden />
          {applied ? `¡Listo! Sumamos ${reward} a tu saldo.` : `Te registraste con el código ${data.usedCode}.`}
        </p>
      )}
    </div>
  )
}
