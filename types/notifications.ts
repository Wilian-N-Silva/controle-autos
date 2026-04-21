import type { InferSelectModel } from 'drizzle-orm'
import type { notifications } from '../db/schema/notifications'

export type Notification = InferSelectModel<typeof notifications>
export type NotificationType = 'new_lead' | 'payment_confirmed' | 'trial_expiring' | 'system'
