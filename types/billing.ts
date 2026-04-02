import type { InferSelectModel } from 'drizzle-orm'
import type { billingEvents } from '@/db/schema/billing-events'

export type BillingEvent = InferSelectModel<typeof billingEvents>

export type AsaasCustomer = {
  id: string
  name: string
  cpfCnpj: string
  email: string | null
  phone: string | null
  externalReference: string | null
}

export type AsaasSubscription = {
  id: string
  customer: string
  status: string
  value: number
  cycle: string
  billingType: string
  nextDueDate: string
  description: string
  externalReference: string | null
}

export type AsaasPayment = {
  id: string
  customer: string
  subscription: string | null
  status: string
  value: number
  billingType: string
  dueDate: string
  externalReference: string | null
  invoiceUrl: string | null
}

export type AsaasWebhookPayload = {
  id: string
  event: string
  payment?: AsaasPayment
}
