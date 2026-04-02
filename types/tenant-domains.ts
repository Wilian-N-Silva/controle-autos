import type { InferSelectModel } from 'drizzle-orm'
import type { tenantDomains } from '@/db/schema/tenant-domains'

export type TenantDomain = InferSelectModel<typeof tenantDomains>
export type DomainStatus = TenantDomain['status']
