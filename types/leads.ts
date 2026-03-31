import type { InferSelectModel, InferInsertModel } from 'drizzle-orm'
import type { leads } from '@/db/schema/leads'

export type Lead = InferSelectModel<typeof leads>
export type LeadInsert = InferInsertModel<typeof leads>
export type LeadStatus = Lead['status']
