import type { CreditBalances, RequestedItem } from "@/domain/checkout"
import type { Cents } from "@/domain/money"
import type { OrderStatus } from "@/domain/order-status"
import type { QuantityMode, SellMode } from "@/domain/quantity"

/** Resultado de toda acción del cliente (servidor o demo). Los mensajes ya están listos para mostrarse. */
export type ActionResult<T = null> = { ok: true; data: T } | { ok: false; error: string; code?: string }

export interface Viewer {
  id: string
  email: string
  fullName: string | null
  phone: string | null
  referralCode: string
  credits: CreditBalances
  /** Distrito de la dirección predeterminada, si existe. */
  districtSlug: string | null
  deletionRequestedAt: string | null
}

export interface AddressDTO {
  id: string
  label: string | null
  districtSlug: string
  line1: string
  reference: string | null
  isDefault: boolean
}

export interface OrderLineDTO {
  id: string
  productId: string
  productName: string
  unitShort: string
  sellMode: SellMode
  mode: QuantityMode
  quantity: number
  estimatedGrams: number | null
  unitPriceCents: Cents
  compareAtPriceCents: Cents | null
  subtotalCents: Cents
  actualGrams: number | null
  actualSubtotalCents: Cents | null
}

export interface OrderEventDTO {
  status: OrderStatus
  at: string
  note: string | null
}

export type IncidentType = "PRODUCTO_FALTANTE" | "PRODUCTO_DANADO" | "DIFERENCIA_PESO" | "PROBLEMA_ENTREGA"
export type IncidentResolution = "CREDITO" | "REEMBOLSO" | "REPOSICION"
export type IncidentStatus = "ABIERTA" | "EN_REVISION" | "RESUELTA" | "RECHAZADA"

export interface IncidentDTO {
  number: number
  type: IncidentType
  preferredResolution: IncidentResolution
  status: IncidentStatus
  description: string | null
  affectedLineIds: string[]
  createdAt: string
}

export interface OrderDTO {
  id: string
  code: string
  status: OrderStatus
  createdAt: string
  deliveryDate: string
  deliveryWindow: string
  districtSlug: string
  districtName: string
  addressLine: string
  addressReference: string | null
  contactName: string
  contactPhone: string
  notes: string | null
  subtotalCents: Cents
  promoSavingsCents: Cents
  deliveryFeeCents: Cents
  credits: CreditBalances
  totalCents: Cents
  advanceCents: Cents
  balanceCents: Cents
  /** Total ajustado por peso real (lo registra el equipo al armar el pedido). */
  finalTotalCents: Cents | null
  advancePaidCents: Cents
  lines: OrderLineDTO[]
  events: OrderEventDTO[]
  incidents: IncidentDTO[]
}

export interface PlaceOrderInput {
  idempotencyKey: string
  items: RequestedItem[]
  districtSlug: string
  addressLine: string
  addressReference: string
  contactName: string
  contactPhone: string
  notes: string
  acceptTerms: boolean
  saveAddress: boolean
  /** Qué saldos a favor usar (por defecto, todos). */
  useCredits: { incidents: boolean; referrals: boolean }
}

export interface ReportIncidentInput {
  orderCode: string
  type: IncidentType
  affectedLineIds: string[]
  description: string
  preferredResolution: IncidentResolution
}

export interface StandingItem {
  productId: string
  mode: QuantityMode
  value: number
}

export interface StandingOrderDTO {
  isPaused: boolean
  districtSlug: string
  addressLine: string
  reference: string | null
  skipDate: string | null
  confirmedFor: string | null
  items: StandingItem[]
}

export interface SaveStandingOrderInput {
  districtSlug: string
  addressLine: string
  reference: string
  items: StandingItem[]
}

export interface ReferralDTO {
  code: string
  rewardCents: Cents
  credits: CreditBalances
  invitees: { name: string; joinedAt: string; rewardCents: Cents; status: "activo" | "pendiente" }[]
  /** Código con el que se registró la persona (si aplica). */
  usedCode: string | null
}

export interface ComplaintInput {
  kind: "RECLAMO" | "QUEJA"
  documentType: string
  documentNumber: string
  consumerName: string
  address: string
  phone: string
  email: string
  isMinor: boolean
  guardianName: string
  orderCode: string
  eventDate: string
  amount: string
  goodType: "PRODUCTO" | "SERVICIO"
  goodDescription: string
  detail: string
  request: string
  declaration: boolean
  dataConsent: boolean
}

export interface ComplaintReceipt extends ComplaintInput {
  sheetNumber: string
  createdAt: string
  dueAt: string
}

export interface SignUpInput {
  email: string
  password: string
  inviteCode: string
  dataConsent: boolean
}

export interface ProfileInput {
  fullName: string
  phone: string
}

export interface AddressInput {
  id?: string
  label: string
  districtSlug: string
  line1: string
  reference: string
  isDefault: boolean
}
