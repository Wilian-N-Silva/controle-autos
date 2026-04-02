'use client'

import { BellIcon, ChevronDownIcon } from 'lucide-react'
import Button from './button'
import Image from 'next/image'
import { usePathname } from 'next/navigation'

export const routeTitles: Record<string, string> = {
  '/': 'Início',
  '/analytics': 'Relatório',
  '/vehicles': 'Pátio',
  '/vehicles/new': 'Novo veículo',
  '/leads': 'Leads',
  '/credits': 'Créditos IA',
  '/settings': 'Configurações',
}

export default function DashBoardHeader() {
  const pathname = usePathname()
  const title = routeTitles[pathname] ?? 'Dashboard'
  return (
    <div className="flex flex-row justify-between items-center">
      <h1>{title}</h1>
      <div className="flex flex-row gap-4 items-center">
        <Button variant="outline">
          <BellIcon color={`#fff`} />
        </Button>
        <div className="flex flex-row gap-2 items-center">
          <div className="rounded overflow-hidden">
            <Image
              src={`https://placehold.co/40x40.webp`}
              alt=""
              width={40}
              height={40}
            />
          </div>
          <span>Wilian Silva</span>
          <ChevronDownIcon />
        </div>
      </div>
    </div>
  )
}
