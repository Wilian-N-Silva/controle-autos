import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import MarketingTags, {
  MarketingTagsNoscript,
} from '@/app/components/marketing-tags'
import '../globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'controle.autos',
  description: 'Vender veículos já é difícil. Anunciar não precisa ser.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR">
      <head>
        <MarketingTags />
      </head>
      <body className={`${inter.className} dark min-h-dvh bg-background text-foreground`}>
        <MarketingTagsNoscript />
        {children}
      </body>
    </html>
  )
}
