import Image from 'next/image'
import Link from 'next/link'
import { ExternalLinkIcon } from 'lucide-react'

export default function HelpHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-nocturne-950/90 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/" className="shrink-0" aria-label="controle.autos">
            <Image
              src="/logo_controle-autos_neutral-50.svg"
              alt="controle.autos"
              width={132}
              height={32}
              priority
            />
          </Link>
          <div className="hidden h-5 w-px bg-white/15 sm:block" />
          <Link
            href="/ajuda"
            className="truncate text-sm font-medium text-white/70 transition-colors hover:text-white"
          >
            Central de Ajuda
          </Link>
        </div>

        <nav className="hidden items-center gap-5 text-sm text-white/55 md:flex">
          <Link href="/ajuda#categorias" className="transition-colors hover:text-white">
            Categorias
          </Link>
          <Link href="/ajuda#populares" className="transition-colors hover:text-white">
            Populares
          </Link>
        </nav>

        <Link
          href="/platform/support"
          className="inline-flex h-9 shrink-0 items-center gap-2 rounded-md border border-white/10 px-3 text-sm font-medium text-white/70 transition-colors hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
        >
          Suporte
          <ExternalLinkIcon className="h-3.5 w-3.5" />
        </Link>
      </div>
    </header>
  )
}
