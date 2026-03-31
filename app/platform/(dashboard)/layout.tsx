import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import '../../globals.css'
import Sidebar from '@/app/components/sidebar'
import DashBoardHeader from '@/app/components/DashboardHeader'
import { createClient } from '@/lib/supabase/server'
import { db } from '@/db'
import { tenants } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { redirect } from 'next/navigation'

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
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.ownerId, user.id),
    columns: { id: true },
  })

  if (!tenant) {
    redirect('/onboarding')
  }

  return (
    <div className={`${inter.className} bg-nocturne-950 bg-cover flex h-dvh`}>
      <Sidebar />
      <div className="flex flex-col w-full p-6 gap-8">
        <DashBoardHeader />
        <div className="h-full w-full">{children}</div>
      </div>
    </div>
  )
}
