import type { InferSelectModel } from 'drizzle-orm'
import type { creditLedger } from '../db/schema/credit-ledger'

export type CreditLedgerEntry = InferSelectModel<typeof creditLedger>
export type CreditOperationType = CreditLedgerEntry['operationType']

export type CreditBalance = {
  monthly: number
  topup: number
  total: number
}
