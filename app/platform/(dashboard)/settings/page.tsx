import { db } from '@/db'
import { tenants } from '@/db/schema'
import { eq, sql } from 'drizzle-orm'
import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { getTenant } from '@/lib/auth/get-tenant'
import { getDomains } from './domains-actions'
import { getPaymentLink } from './billing-actions'
import UserProfileSection from './user-profile-section'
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
  const activeTab = (params.tab ?? 'perfil') as SettingsTab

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

  const session = await auth.api.getSession({ headers: await headers() })
  const userInfo = {
    name: session?.user?.name ?? '',
    email: session?.user?.email ?? '',
    image: session?.user?.image ?? null,
  }

  const [config, domains, paymentLink] = await Promise.all([
    Promise.resolve((tenant.config as TenantConfig) ?? {}),
    getDomains(tenant.id),
    tenant.subscriptionStatus === 'pending' ? getPaymentLink() : null,
  ])

  return (
    <div className="flex flex-col max-w-3xl">
      <SettingsTabs active={activeTab} />
      {activeTab === 'perfil' && <UserProfileSection user={userInfo} />}
      {activeTab === 'loja' && <ProfileSection tenant={tenant} />}
      {activeTab === 'assinatura' && (
        <BillingSection tenant={tenant} paymentLink={paymentLink} />
      )}
      {activeTab === 'integracoes' && <TrackingTagsSection config={config} />}
      {activeTab === 'dominio' && <DomainsSection domains={domains} />}
    </div>
  )
}
