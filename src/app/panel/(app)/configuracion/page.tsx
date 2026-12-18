/** Panel → Configuración (solo administración): reglas de venta y envío, y gestión del personal. */

import type { Metadata } from "next"
import { Suspense } from "react"
import { Card } from "@/components/panel/filters"
import { PanelPageSkeleton } from "@/components/panel/page-skeleton"
import { PanelContent, PanelHeader } from "@/components/panel/panel-header"
import { Tag } from "@/components/panel/status-pill"
import { formatLimaDateTime } from "@/domain/schedule"
import { getDb } from "@/server/db"
import { loadStoreSettings } from "@/server/settings"
import { requireStaffPage, ROLE_LABEL } from "@/server/staff"
import { LoginImageForm } from "./login-image-form"
import { AddStaffForm, RevokeButton, SettingsForm } from "./settings-forms"

export const metadata: Metadata = { title: "Configuración y personal" }

export default function Page() {
  return (
    <>
      <PanelHeader title="Configuración y personal" subtitle="Reglas de operación semanal y permisos del equipo" />
      <Suspense fallback={<PanelPageSkeleton />}>
        <SettingsContent />
      </Suspense>
    </>
  )
}

async function SettingsContent() {
  const me = await requireStaffPage("ADMINISTRADORA")
  const db = getDb()
  const [settings, row, staff] = await Promise.all([
    loadStoreSettings(),
    db.setting.findUnique({ where: { key: "store" } }),
    db.profile.findMany({ where: { role: { in: ["OPERADOR", "ADMINISTRADORA"] } }, orderBy: [{ role: "desc" }, { fullName: "asc" }] }),
  ])
  const editor = row?.updatedById ? await db.profile.findUnique({ where: { id: row.updatedById }, select: { fullName: true, email: true } }) : null
  return (
    <PanelContent>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card className="p-5">
          <h2 className="text-headline-md">Reglas de venta y envío</h2>
          <p className="mb-4 text-body-sm text-muted-foreground">
            {row ? `Último cambio: ${editor?.fullName ?? editor?.email ?? "sistema"} · ${formatLimaDateTime(row.updatedAt)} h` : "Valores por defecto"}
          </p>
          <SettingsForm settings={settings} />
        </Card>
        <Card className="p-5">
          <h2 className="text-headline-md">Personal</h2>
          <p className="mb-4 text-body-sm text-muted-foreground">Control de accesos por rol. La administración ingresa con verificación en dos pasos.</p>
          <ul className="mb-5 divide-y divide-border">
            {staff.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 text-title-md">
                    {s.fullName ?? s.email}
                    <Tag tone={s.role === "ADMINISTRADORA" ? "kraft" : "green"}>{ROLE_LABEL[s.role as "OPERADOR" | "ADMINISTRADORA"]}</Tag>
                  </p>
                  <p className="truncate text-body-sm text-muted-foreground">
                    {s.email} · {s.isActive ? "Activo" : "Inactivo"}
                  </p>
                </div>
                {s.id !== me.id && <RevokeButton id={s.id} name={s.fullName ?? s.email} />}
              </li>
            ))}
          </ul>
          <AddStaffForm />
        </Card>
        <Card className="p-5">
          <h2 className="text-headline-md">Foto de las pantallas de acceso</h2>
          <p className="mb-4 text-body-sm text-muted-foreground">Fondo de ingreso, registro y recuperación de la tienda, y del ingreso al panel.</p>
          <LoginImageForm current={settings.loginImageUrl} />
        </Card>
      </div>
    </PanelContent>
  )
}
