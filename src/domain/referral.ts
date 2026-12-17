import type { Cents } from "./money"

/** Beneficio por invitación: lo recibe quien se registra con el código y quien invitó. */
export const REFERRAL_REWARD_CENTS: Cents = 1500

/** Código personal legible: MKT-LUCIA15 (base del nombre o correo + 2 dígitos). */
export function makeReferralCode(source: string, random: () => number = Math.random): string {
  const base =
    source
      .split("@")[0]
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toUpperCase()
      .replace(/[^A-Z]/g, "")
      .slice(0, 8) || "AMIGO"
  const digits = String(10 + Math.floor(random() * 90))
  return `MKT-${base}${digits}`
}

/** Normaliza un código de invitación escrito por el usuario (espacios y mayúsculas). */
export function normalizeInviteCode(code: string): string {
  return code.trim().toUpperCase()
}
