import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import '../../globals.css'
import Sidebar from '@/app/components/sidebar'
import DashBoardHeader from '@/app/components/DashboardHeader'
import { TenantProvider } from '@/lib/contexts/tenant-context'
import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { db } from '@/db'
import { tenants } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { redirect } from 'next/navigation'
import { getEntitlements } from '@/lib/entitlements'
import { isReadOnly, getTrialDaysRemaining } from '@/lib/entitlements'
import { getTenantCustomDomain } from '@/lib/tenant/public-url'
import OnboardingModal from './_components/onboarding-modal'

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
    return (
      <div className={`${inter.className} bg-nocturne-950 flex h-dvh`}>
        <aside className="w-64 border-r border-white/5 bg-nocturne-900/40 p-4 flex flex-col gap-3">
          <div className="h-8 w-32 rounded bg-white/5" />
          <div className="mt-6 flex flex-col gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-8 rounded bg-white/5" />
            ))}
          </div>
        </aside>
        <div className="flex flex-col w-full p-6 gap-4">
          <div className="h-12 rounded bg-white/5" />
          <div className="h-full w-full rounded-2xl bg-white/[0.02] border border-white/5" />
        </div>
        <OnboardingModal />
      </div>
    )
  }

  const onboardingPending = !tenant.onboardingCompletedAt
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
      {onboardingPending && <OnboardingModal />}
    </TenantProvider>
  )
}
