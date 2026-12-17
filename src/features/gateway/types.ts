/**
 * Contrato `Gateway`: todas las operaciones de cuenta y pedido que la UI del cliente puede pedir.
 * Permite cambiar entre el backend real y el modo demo sin tocar los componentes.
 */

import type {
  ActionResult,
  AddressDTO,
  AddressInput,
  ComplaintInput,
  ComplaintReceipt,
  OrderDTO,
  PlaceOrderInput,
  ProfileInput,
  ReferralDTO,
  ReportIncidentInput,
  SaveStandingOrderInput,
  SignUpInput,
  StandingOrderDTO,
  Viewer,
} from "../types"

export type StandingChange = "pause" | "resume" | "skip" | "unskip" | "confirm" | "delete"

/**
 * Puerta única de datos del cliente. Dos implementaciones con el mismo contrato:
 * - remote: Supabase Auth + Server Actions (Prisma). Producción y desarrollo con base de datos.
 * - demo: localStorage. Vista previa estática (GitHub Pages) sin servidor.
 */
export interface Gateway {
  mode: "remote" | "demo"
  getViewer(): Promise<Viewer | null>
  signIn(email: string, password: string): Promise<ActionResult>
  signUp(input: SignUpInput): Promise<ActionResult<{ needsVerification: boolean }>>
  signInWithGoogle(next: string): Promise<ActionResult>
  signOut(): Promise<void>
  sendRecoveryCode(email: string): Promise<ActionResult>
  verifyRecoveryCode(email: string, code: string): Promise<ActionResult>
  updatePassword(password: string): Promise<ActionResult>
  checkInviteCode(code: string): Promise<ActionResult<{ rewardCents: number }>>

  updateProfile(input: ProfileInput): Promise<ActionResult>
  listAddresses(): Promise<ActionResult<AddressDTO[]>>
  saveAddress(input: AddressInput): Promise<ActionResult>
  deleteAddress(id: string): Promise<ActionResult>
  getReferrals(): Promise<ActionResult<ReferralDTO>>
  applyInviteCode(code: string): Promise<ActionResult>
  requestDataDeletion(): Promise<ActionResult>

  listOrders(): Promise<ActionResult<OrderDTO[]>>
  getOrder(code: string): Promise<ActionResult<OrderDTO | null>>
  placeOrder(input: PlaceOrderInput): Promise<ActionResult<{ code: string }>>
  cancelOrder(code: string): Promise<ActionResult>
  reportIncident(input: ReportIncidentInput): Promise<ActionResult<{ number: number }>>

  getStandingOrder(): Promise<ActionResult<StandingOrderDTO | null>>
  saveStandingOrder(input: SaveStandingOrderInput): Promise<ActionResult>
  updateStandingOrder(change: StandingChange): Promise<ActionResult>

  submitComplaint(input: ComplaintInput): Promise<ActionResult<ComplaintReceipt>>
}
