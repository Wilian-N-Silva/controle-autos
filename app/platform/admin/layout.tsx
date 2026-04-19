import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import '../../globals.css'
import { requireAdmin } from '@/lib/auth/require-admin'
import AdminSidebar from './admin-sidebar'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: {
    template: '%s | Admin — controle.autos',
    default: 'Admin — controle.autos',
  },
}

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  await requireAdmin()

  return (
    <div className={`${inter.className} dark flex min-h-dvh bg-background text-foreground`}>
      <AdminSidebar />
      <main className="flex max-h-dvh min-w-0 flex-1 flex-col gap-4 overflow-y-auto p-4 pb-24 sm:p-6 lg:pb-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="rounded-full bg-destructive px-2 py-0.5 text-xs font-bold text-destructive-foreground">
            ADMIN
          </span>
          <span>Painel administrativo</span>
        </div>
        <div className="w-full">{children}</div>
      </main>
    </div>
  )
}
