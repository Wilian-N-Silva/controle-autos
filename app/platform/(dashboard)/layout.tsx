import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import '../../globals.css'
import Sidebar from '@/app/components/sidebar'
import DashBoardHeader from '@/app/components/DashboardHeader'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: {
    template: '%s | controle.autos',
    default: 'controle.autos',
  },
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
      <div className="flex flex-col w-full p-6 gap-8">
        <DashBoardHeader />
        <div className="h-full w-full ">{children}</div>
      </div>
    </div>
  )
}
