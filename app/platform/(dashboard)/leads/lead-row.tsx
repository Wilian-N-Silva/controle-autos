'use client'

import { useState, useTransition } from 'react'
import { updateLeadStatus, updateLeadNotes, updateLeadAssignment } from './actions'
import { ChevronDownIcon, ChevronUpIcon, MessageSquareIcon } from 'lucide-react'
import type { LeadStatus } from '@/types'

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
    createdAt: Date
    vehicle: { id: string; title: string } | null
  }
}

export default function LeadRow({ lead }: LeadRowProps) {
  const config = STATUS_CONFIG[lead.status] ?? STATUS_CONFIG.new
  const [expanded, setExpanded] = useState(false)
  const [notes, setNotes] = useState(lead.notes ?? '')
  const [assignedTo, setAssignedTo] = useState(lead.assignedTo ?? '')
  const [isPending, startTransition] = useTransition()

  function handleStatusChange(e: React.ChangeEvent<HTMLSelectElement>) {
    updateLeadStatus(lead.id, e.target.value as LeadStatus)
  }

  function handleSaveNotes() {
    startTransition(async () => {
      await updateLeadNotes(lead.id, notes)
    })
  }

  function handleSaveAssignment() {
    startTransition(async () => {
      await updateLeadAssignment(lead.id, assignedTo)
    })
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
        onClick={() => setExpanded(!expanded)}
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
            {expanded ? (
              <ChevronUpIcon className="w-4 h-4 text-white/30" />
            ) : (
              <ChevronDownIcon className="w-4 h-4 text-white/30" />
            )}
          </div>
        </td>
      </tr>
      {expanded && (
        <tr className="border-b border-white/5 bg-white/[0.02]">
          <td colSpan={5} className="px-4 py-4">
            <div className="flex flex-col gap-3 max-w-2xl">
              {/* Lead message */}
              {lead.message && (
                <div>
                  <span className="text-xs text-white/40 block mb-1">
                    Mensagem do lead
                  </span>
                  <p className="text-sm text-white/70 bg-white/5 rounded-lg p-3">
                    {lead.message}
                  </p>
                </div>
              )}

              {/* Assignment */}
              <div className="flex items-center gap-3">
                <label className="text-xs text-white/40 shrink-0 w-24">
                  Responsável
                </label>
                <input
                  type="text"
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                  onBlur={handleSaveAssignment}
                  placeholder="Nome do vendedor"
                  className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-blue-500/50"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="text-xs text-white/40 block mb-1">
                  Anotações
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  onBlur={handleSaveNotes}
                  rows={3}
                  placeholder="Adicione observações sobre este lead..."
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-blue-500/50 resize-y"
                />
              </div>

              {isPending && (
                <p className="text-xs text-white/30">Salvando...</p>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  )
}
