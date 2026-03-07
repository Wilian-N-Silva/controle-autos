import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import '../../globals.css'
import Sidebar from '@/app/components/sidebar'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'controle.autos',
  description: 'Vender veículos já é difícil. Anunciar não precisa ser.',
}

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <div className={`${inter.className} bg-nocturne-950 bg-cover flex h-dvh`}>
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-6">{children}</main>
    </div>
  )
}
