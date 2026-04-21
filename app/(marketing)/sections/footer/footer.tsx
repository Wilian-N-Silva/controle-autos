import Image from 'next/image'
import Link from 'next/link'

const legalLinks = [
  { label: 'Termos de Uso', href: '/legal/termos-de-uso' },
  { label: 'Politica de Privacidade', href: '/legal/politica-de-privacidade' },
  { label: 'Politica de Cookies', href: '/legal/politica-de-cookies' },
  { label: 'Uso Aceitavel', href: '/legal/uso-aceitavel' },
]

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="flex justify-center border-t border-white/10 mt-16">
      <div className="flex flex-col md:flex-row items-center justify-between w-full max-w-304 py-8 gap-6">
        <div className="flex flex-col items-center md:items-start gap-2">
          <Image
            src="logo_controle-autos_neutral-50.svg"
            alt="controle.autos"
            width={120}
            height={38}
          />
          <p className="text-xs text-white/65">
            &copy; {year} controle.autos. Todos os direitos reservados.
          </p>
        </div>

        <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2">
          {legalLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-xs text-white/70 hover:text-white transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  )
}
