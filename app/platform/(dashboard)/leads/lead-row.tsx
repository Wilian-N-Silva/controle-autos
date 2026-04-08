'use client'

import { useState } from 'react'
import { updateLeadStatus } from './actions'
import { MessageSquareIcon } from 'lucide-react'
import type { LeadStatus } from '@/types'
import LeadDetailModal from './lead-detail-modal'

const STATUS_CONFIG: Record<
  string,
  { label: string; bg: string; text: string }
> = {
  new: { label: 'Novo', bg: 'bg-blue-100', text: 'text-blue-700' },
  in_progress: {
    label: 'Em andamento',
    bg: 'bg-yellow-100',
    text: 'text-yellow-700',
  },
  converted: {
    label: 'Convertido',
    bg: 'bg-green-100',
    text: 'text-green-700',
  },
  lost: { label: 'Perdido', bg: 'bg-red-100', text: 'text-red-700' },
}

type LeadRowProps = {
  lead: {
    id: string
    name: string
    phone: string
    email: string | null
    message: string | null
    status: string
    source: string
    notes: string | null
    assignedTo: string | null
    utmSource: string | null
    utmMedium: string | null
    utmCampaign: string | null
    createdAt: Date
    updatedAt: Date
    vehicle: { id: string; title: string } | null
  }
}

export default function LeadRow({ lead }: LeadRowProps) {
  const config = STATUS_CONFIG[lead.status] ?? STATUS_CONFIG.new
  const [modalOpen, setModalOpen] = useState(false)

  function handleStatusChange(e: React.ChangeEvent<HTMLSelectElement>) {
    updateLeadStatus(lead.id, e.target.value as LeadStatus)
  }

  const date = new Date(lead.createdAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })

  const hasNotes = !!lead.notes

  return (
    <>
      <tr
        className="border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer"
        onClick={() => setModalOpen(true)}
      >
        <td className="px-4 py-3">
          <div>
            <p className="font-medium">{lead.name}</p>
            <p className="text-sm text-white/40">{lead.phone}</p>
            {lead.email && (
              <p className="text-sm text-white/40">{lead.email}</p>
            )}
          </div>
        </td>
        <td className="px-4 py-3 text-sm">
          {lead.vehicle ? (
            <span className="text-white/60">{lead.vehicle.title}</span>
          ) : (
            <span className="text-white/30">—</span>
          )}
        </td>
        <td className="px-4 py-3 text-sm capitalize text-white/60">
          {lead.source === 'whatsapp' ? 'WhatsApp' : 'Formulário'}
        </td>
        <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
          <select
            value={lead.status}
            onChange={handleStatusChange}
            className={`text-xs font-medium px-2 py-1 rounded-full border-0 cursor-pointer ${config.bg} ${config.text}`}
          >
            <option value="new">Novo</option>
            <option value="in_progress">Em andamento</option>
            <option value="converted">Convertido</option>
            <option value="lost">Perdido</option>
          </select>
        </td>
        <td className="px-4 py-3 text-sm text-white/40">
          <div className="flex items-center gap-2">
            {date}
            {hasNotes && (
              <MessageSquareIcon className="w-3.5 h-3.5 text-blue-400" />
            )}
          </div>
        </td>
      </tr>
      <LeadDetailModal
        lead={lead}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  )
}
