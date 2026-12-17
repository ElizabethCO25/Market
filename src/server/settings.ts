import "server-only"
import { cacheLife, cacheTag } from "next/cache"
import { DEFAULT_SETTINGS, type StoreSettings } from "@/domain/settings"
import { getDb, isDemoMode } from "./db"

/** Etiqueta de caché de la configuración; se invalida al guardar desde el panel. */
export const SETTINGS_TAG = "settings"

/** Configuración de la tienda: valores guardados en BD sobre los valores por defecto. */
export async function getStoreSettings(): Promise<StoreSettings> {
  "use cache"
  cacheLife("minutes")
  cacheTag(SETTINGS_TAG)
  return loadStoreSettings()
}

/** Lectura sin caché: la usan las acciones que registran pedidos. */
export async function loadStoreSettings(): Promise<StoreSettings> {
  if (isDemoMode) return DEFAULT_SETTINGS
  const row = await getDb().setting.findUnique({ where: { key: "store" } })
  const stored = (row?.value ?? {}) as Partial<StoreSettings>
  return { ...DEFAULT_SETTINGS, ...stored }
}
