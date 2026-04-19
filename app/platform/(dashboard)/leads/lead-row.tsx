'use client'

import { useState } from 'react'
import { updateLeadStatus } from './actions'
import { MessageSquareIcon } from 'lucide-react'
import type { LeadStatus } from '@/types'
import LeadDetailModal from './lead-detail-modal'
import { cn } from '@/lib/utils/cn'

const STATUS_CONFIG: Record<
  string,
  { label: string; bg: string; text: string }
> = {
  new: {
    label: 'Novo',
    bg: 'bg-[var(--status-info-bg-subtle)]',
    text: 'text-[var(--status-info-fg)]',
  },
  in_progress: {
    label: 'Em andamento',
    bg: 'bg-[var(--status-warning-bg-subtle)]',
    text: 'text-[var(--status-warning-fg)]',
  },
  converted: {
    label: 'Convertido',
    bg: 'bg-[var(--status-success-bg-subtle)]',
    text: 'text-[var(--status-success-fg)]',
  },
  lost: {
    label: 'Perdido',
    bg: 'bg-[var(--status-error-bg-subtle)]',
    text: 'text-[var(--status-error-fg)]',
  },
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
        className="cursor-pointer border-b border-border transition-colors hover:bg-muted/50"
        onClick={() => setModalOpen(true)}
      >
        <td className="px-4 py-3">
          <div>
            <p className="font-medium">{lead.name}</p>
            <p className="text-sm text-muted-foreground">{lead.phone}</p>
            {lead.email && (
              <p className="text-sm text-muted-foreground">{lead.email}</p>
            )}
          </div>
        </td>
        <td className="px-4 py-3 text-sm">
          {lead.vehicle ? (
            <span className="text-muted-foreground">{lead.vehicle.title}</span>
          ) : (
            <span className="text-muted-foreground">-</span>
          )}
        </td>
        <td className="px-4 py-3 text-sm capitalize text-muted-foreground">
          {lead.source === 'whatsapp' ? 'WhatsApp' : 'Formulario'}
        </td>
        <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
          <select
            value={lead.status}
            onChange={handleStatusChange}
            className={cn(
              'cursor-pointer rounded-full border border-transparent px-2 py-1 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-ring',
              config.bg,
              config.text,
            )}
          >
            <option value="new">Novo</option>
            <option value="in_progress">Em andamento</option>
            <option value="converted">Convertido</option>
            <option value="lost">Perdido</option>
          </select>
        </td>
        <td className="px-4 py-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            {date}
            {hasNotes && (
              <MessageSquareIcon className="h-3.5 w-3.5 text-[var(--accent-fg)]" />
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
