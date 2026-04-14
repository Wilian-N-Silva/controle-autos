import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import '../../globals.css'
import Sidebar from '@/app/components/sidebar'
import DashBoardHeader from '@/app/components/DashboardHeader'
import { TenantProvider } from '@/lib/contexts/tenant-context'
import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { db } from '@/db'
import { tenants, onboardingState } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { redirect } from 'next/navigation'
import { getEntitlements } from '@/lib/entitlements'
import { isReadOnly, getTrialDaysRemaining } from '@/lib/entitlements'
import { getTenantCustomDomain } from '@/lib/tenant/public-url'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: {
    template: '%s | controle.autos',
    default: 'controle.autos',
  },
  description: 'Vender veiculos ja e dificil. Anunciar nao precisa ser.',
}

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session?.user) {
    redirect('/login')
  }

  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.ownerId, session.user.id),
  })

  if (!tenant) {
    // Check if onboarding is in progress
    const onboarding = await db.query.onboardingState.findFirst({
      where: eq(onboardingState.userId, session.user.id),
      columns: { completedAt: true },
    })

    // No tenant and no onboarding, or onboarding not complete → redirect to onboarding
    if (!onboarding || !onboarding.completedAt) {
      redirect('/onboarding')
    }

    // Onboarding complete but no tenant (shouldn't happen) — redirect to onboarding
    redirect('/onboarding')
  }

  // If onboarding not completed, redirect back
  if (!tenant.onboardingCompletedAt) {
    redirect('/onboarding')
  }

  const readOnly = isReadOnly(tenant)
  const entitlements = getEntitlements(tenant.planTier)
  const trialDaysRemaining = getTrialDaysRemaining(tenant)
  const customDomain = await getTenantCustomDomain(tenant.id)

  return (
    <TenantProvider
      value={{
        tenant,
        user: {
          name: session.user.name ?? '',
          email: session.user.email ?? '',
          image: session.user.image ?? null,
          twoFactorEnabled: !!(session.user as { twoFactorEnabled?: boolean }).twoFactorEnabled,
        },
        isReadOnly: readOnly,
        entitlements,
        trialDaysRemaining,
        customDomain,
      }}
    >
      <div className={`${inter.className} bg-nocturne-950 bg-cover flex h-dvh`}>
        <Sidebar />
        <div className="flex flex-col w-full p-6 gap-4">
          <DashBoardHeader />
          <div className="h-full w-full">{children}</div>
        </div>
      </div>
    </TenantProvider>
  )
}
