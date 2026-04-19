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
      <div className={`${inter.className} dark flex min-h-dvh bg-background text-foreground`}>
        <aside className="hidden w-64 flex-col gap-3 border-r border-border bg-sidebar p-4 lg:flex">
          <div className="h-8 w-32 rounded bg-muted" />
          <div className="mt-6 flex flex-col gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-8 rounded bg-muted" />
            ))}
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:p-6">
          <div className="h-12 rounded bg-muted" />
          <div className="min-h-96 w-full rounded-lg border border-border bg-card" />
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
      <div className={`${inter.className} dark flex min-h-dvh bg-background text-foreground`}>
        <Sidebar />
        <main className="flex max-h-dvh min-w-0 flex-1 flex-col gap-4 overflow-y-auto p-4 pb-24 sm:p-6 lg:pb-6">
          <DashBoardHeader />
          <div className="w-full">{children}</div>
        </main>
      </div>
      {onboardingPending && <OnboardingModal />}
    </TenantProvider>
  )
}
