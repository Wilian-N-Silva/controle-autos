import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import '../globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title:
    'LP controle.autos - Vender veículos já é difícil. Anunciar não precisa ser.',
  description: 'Vender veículos já é difícil. Anunciar não precisa ser.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR">
      <body
        className={`${inter.className} w-screen h-screen bg-linear-to-t to-nocturne-700 from-nocturne-900`}
      >
        {children}
      </body>
    </html>
  )
}
