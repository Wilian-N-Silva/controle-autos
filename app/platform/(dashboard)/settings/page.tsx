import { db } from '@/db'
import { tenants } from '@/db/schema'
import { eq, sql } from 'drizzle-orm'
import { getTenant } from '@/lib/auth/get-tenant'
import { getDomains } from './domains-actions'
import { getPaymentLink } from './billing-actions'
import ProfileSection from './profile-section'
import TrackingTagsSection from './tracking-tags-section'
import DomainsSection from './domains-section'
import BillingSection from './billing-section'
import SettingsTabs from './settings-tabs'
import type { SettingsTab } from './settings-tabs'
import type { TenantConfig } from '@/types'

type Props = {
  searchParams: Promise<Record<string, string | undefined>>
}

export default async function SettingsPage({ searchParams }: Props) {
  const params = await searchParams
  const activeTab = getTenantSettingsTab(params.tab)

  let { tenant } = await getTenant()

  // Auto-expire: if cancelsAt has passed, finalize cancellation
  if (tenant.cancelsAt && new Date(tenant.cancelsAt) <= new Date()) {
    await db
      .update(tenants)
      .set({
        subscriptionStatus: 'canceled',
        cancelsAt: null,
        billingType: null,
        subscriptionNextDueDate: null,
        updatedAt: sql`now()`,
      })
      .where(eq(tenants.id, tenant.id))

    // Re-fetch to get updated state
    ;({ tenant } = await getTenant())
  }

  const [config, domains, paymentLink] = await Promise.all([
    Promise.resolve((tenant.config as TenantConfig) ?? {}),
    getDomains(),
    tenant.subscriptionStatus === 'pending' ? getPaymentLink() : null,
  ])

  return (
    <div className="flex w-full flex-col">
      <SettingsTabs active={activeTab} />
      {activeTab === 'loja' && <ProfileSection tenant={tenant} />}
      {activeTab === 'assinatura' && (
        <BillingSection tenant={tenant} paymentLink={paymentLink} />
      )}
      {activeTab === 'integracoes' && <TrackingTagsSection config={config} />}
      {activeTab === 'dominio' && (
        <DomainsSection domains={domains} tenantSlug={tenant.slug} />
      )}
    </div>
  )
}

function getTenantSettingsTab(tab: string | undefined): SettingsTab {
  if (
    tab === 'assinatura' ||
    tab === 'integracoes' ||
    tab === 'dominio' ||
    tab === 'loja'
  ) {
    return tab
  }

  return 'loja'
}
