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
    <div
      className={`${inter.className} bg-nocturne-950 bg-cover flex h-dvh`}
    >
      <AdminSidebar />
      <div className="flex flex-col w-full p-6 gap-4 overflow-auto">
        <div className="flex items-center gap-2 text-white/40 text-sm">
          <span className="bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
            ADMIN
          </span>
          <span>Painel administrativo</span>
        </div>
        <div className="h-full w-full">{children}</div>
      </div>
    </div>
  )
}
