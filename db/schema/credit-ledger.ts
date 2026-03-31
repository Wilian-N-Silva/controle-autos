import {
  pgTable,
  uuid,
  integer,
  text,
  timestamp,
} from 'drizzle-orm/pg-core'
import { tenants } from './tenants'
import { creditOperationTypeEnum } from './enums'

export const creditLedger = pgTable('credit_ledger', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id')
    .notNull()
    .references(() => tenants.id, { onDelete: 'cascade' }),
  operationType: creditOperationTypeEnum('operation_type').notNull(),
  amount: integer('amount').notNull(), // positive = credit, negative = debit
  balanceAfter: integer('balance_after').notNull(),
  description: text('description'),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})
