"use server"

import { rateLimit } from "../rate-limit"
import { getStaffSession } from "../staff"

export type PanelStep = "login" | "forbidden" | "mfa-enroll" | "mfa-verify" | "ready"

/** Indica al ingreso del panel qué paso falta (contraseña, permisos o MFA). */
export async function panelStepAction(): Promise<PanelStep> {
  const state = await getStaffSession()
  if (state.step !== "ready" && state.step !== "login") {
    // Evita sondeos repetidos desde una misma sesión.
    if (!rateLimit(`panel-step:${"staff" in state ? state.staff.id : "anon"}`, 30, 60_000)) return "login"
  }
  return state.step
}
