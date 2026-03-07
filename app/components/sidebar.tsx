// components/Sidebar.tsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Image from 'next/image'
import Button from './button'
import { signOut } from '../platform/(dashboard)/actions'

const links = [
  { href: '/', label: 'Dashboard' },
  { href: '/vehicles', label: 'Pátio' },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-70 h-full flex flex-col bg-linear-to-t from-nocturne-700 to-nocturne-900 rounded-tr-4xl rounded-br-4xl px-6 py-8 gap-8 justify-between">
      <div>
        <Image
          className="mx-auto"
          src="/logo_controle-autos_neutral-50.svg"
          alt=""
          width={148}
          height={48}
        />
      </div>

      <div className="flex flex-col h-full">
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={`
            px-3 py-2 rounded text-sm font-medium transition-colors
            ${
              pathname === href
                ? 'bg-blue-50 text-blue-600'
                : 'text-slate-600 hover:bg-slate-100'
            }
          `}
          >
            {label}
          </Link>
        ))}
        <Button onClick={signOut} variant="ghost">
          Sair
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex flex-col gap-6 rounded-3xl p-6 bg-nocturne-800">
          <div className="flex flex-col gap-2">
            <h3 className="font-bold text-xl">Seja Pro</h3>
            <p className="text-sm">
              Contrate o plano Pro agora e tenha mais benefícios
            </p>
          </div>
          <Button className="w-full" variant="secondary">
            Saiba mais
          </Button>
        </div>
        <div className="text-center">
          <span className="">v.0.0.1.a</span>
        </div>
      </div>
    </aside>
  )
}
