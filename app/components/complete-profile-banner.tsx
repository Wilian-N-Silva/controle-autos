'use client'

import { useState } from 'react'
import { useTenant } from '@/lib/contexts/tenant-context'
import { CheckCircle2, Circle, ChevronDown, ChevronUp, ClipboardCheck } from 'lucide-react'
import Link from 'next/link'

type ChecklistItem = {
  key: string
  label: string
  done: boolean
  href: string
}

export default function CompleteProfileBanner() {
  const { tenant } = useTenant()
  const [expanded, setExpanded] = useState(false)

  const items: ChecklistItem[] = [
    {
      key: 'logo',
      label: 'Adicionar logotipo',
      done: !!tenant.logoUrl,
      href: '/settings',
    },
    {
      key: 'color',
      label: 'Definir cor principal',
      done: !!tenant.primaryColor,
      href: '/settings',
    },
    {
      key: 'social',
      label: 'Adicionar redes sociais',
      done: !!(tenant.socialLinks && Object.keys(tenant.socialLinks as object).length > 0),
      href: '/settings',
    },
    {
      key: 'whatsapp',
      label: 'Configurar WhatsApp da unidade',
      done: !!tenant.phoneWhatsapp,
      href: '/settings',
    },
    {
      key: 'vehicle',
      label: 'Cadastrar primeiro veículo',
      done: tenant.firstVehicleRegistered,
      href: '/vehicles/new',
    },
  ]

  const completedCount = items.filter((i) => i.done).length
  const allDone = completedCount === items.length

  // Don't show if everything is complete
  if (allDone) return null

  const pendingItems = items.filter((i) => !i.done)
  const doneItems = items.filter((i) => i.done)

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-4 py-3"
      >
        <div className="flex items-center gap-3">
          <ClipboardCheck className="w-5 h-5 text-blue-400 shrink-0" />
          <div className="text-left">
            <p className="text-sm font-medium">Complete seu cadastro</p>
            <p className="text-xs text-white/40">
              {completedCount} de {items.length} concluído{completedCount !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {/* Progress bar */}
          <div className="w-24 h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all"
              style={{ width: `${(completedCount / items.length) * 100}%` }}
            />
          </div>
          {expanded ? (
            <ChevronUp className="w-4 h-4 text-white/40" />
          ) : (
            <ChevronDown className="w-4 h-4 text-white/40" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-3 flex flex-col gap-1.5">
          {pendingItems.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className="flex items-center gap-2.5 py-1.5 px-2 rounded-md hover:bg-white/5 transition-colors"
            >
              <Circle className="w-4 h-4 text-white/20 shrink-0" />
              <span className="text-sm text-white/70">{item.label}</span>
            </Link>
          ))}
          {doneItems.map((item) => (
            <div
              key={item.key}
              className="flex items-center gap-2.5 py-1.5 px-2"
            >
              <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />
              <span className="text-sm text-white/40 line-through">{item.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
