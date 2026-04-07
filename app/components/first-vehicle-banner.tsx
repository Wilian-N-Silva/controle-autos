'use client'

import { useTenant } from '@/lib/contexts/tenant-context'
import { CarIcon } from 'lucide-react'
import Link from 'next/link'

export default function FirstVehicleBanner() {
  const { tenant } = useTenant()

  if (tenant.firstVehicleRegistered) return null

  return (
    <div className="flex items-center justify-between gap-4 bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-3">
      <div className="flex items-center gap-3">
        <CarIcon className="w-5 h-5 text-green-400 shrink-0" />
        <p className="text-sm text-green-300">
          Cadastre seu primeiro veículo para começar a usar a plataforma.{' '}
          <a
            href="/ajuda/vehicles/cadastrar-primeiro-veiculo"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-green-200"
          >
            Ver como fazer
          </a>
        </p>
      </div>
      <Link
        href="/vehicles/new"
        className="shrink-0 px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors"
      >
        Cadastrar veículo
      </Link>
    </div>
  )
}
