'use client'

import { useState, useTransition } from 'react'
import Modal from '@/app/components/modal'
import { updateLeadStatus, updateLeadNotes, updateLeadAssignment } from './actions'
import {
  MessageCircleIcon,
  MailIcon,
  PhoneIcon,
  CarIcon,
  ExternalLinkIcon,
} from 'lucide-react'
import type { LeadStatus } from '@/types'

const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string }> = {
  new: { label: 'Novo', bg: 'bg-blue-500/15', text: 'text-blue-400' },
  in_progress: { label: 'Em andamento', bg: 'bg-yellow-500/15', text: 'text-yellow-400' },
  converted: { label: 'Convertido', bg: 'bg-green-500/15', text: 'text-green-400' },
  lost: { label: 'Perdido', bg: 'bg-red-500/15', text: 'text-red-400' },
}

type LeadData = {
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

type LeadDetailModalProps = {
  lead: LeadData
  open: boolean
  onClose: () => void
}

export default function LeadDetailModal({ lead, open, onClose }: LeadDetailModalProps) {
  const [notes, setNotes] = useState(lead.notes ?? '')
  const [assignedTo, setAssignedTo] = useState(lead.assignedTo ?? '')
  const [isPending, startTransition] = useTransition()
  const config = STATUS_CONFIG[lead.status] ?? STATUS_CONFIG.new

  function handleStatusChange(e: React.ChangeEvent<HTMLSelectElement>) {
    startTransition(async () => {
      await updateLeadStatus(lead.id, e.target.value as LeadStatus)
    })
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

  const phone = lead.phone.replace(/\D/g, '')
  const date = new Date(lead.createdAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  const hasUtm = lead.utmSource || lead.utmMedium || lead.utmCampaign

  return (
    <Modal open={open} onClose={onClose} title="Detalhes do lead" size="lg">
      <div className="flex flex-col gap-5">
        {/* Contact info + actions */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-medium">{lead.name}</h3>
            <p className="text-sm text-white/50">{lead.phone}</p>
            {lead.email && <p className="text-sm text-white/50">{lead.email}</p>}
            <p className="text-xs text-white/30 mt-1">{date}</p>
          </div>
          <select
            value={lead.status}
            onChange={handleStatusChange}
            className={`text-xs font-medium px-3 py-1.5 rounded-full border-0 cursor-pointer ${config.bg} ${config.text}`}
          >
            <option value="new">Novo</option>
            <option value="in_progress">Em andamento</option>
            <option value="converted">Convertido</option>
            <option value="lost">Perdido</option>
          </select>
        </div>

        {/* Contact action buttons */}
        <div className="flex flex-wrap gap-2">
          <a
            href={`https://wa.me/55${phone}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 bg-green-600/20 text-green-400 hover:bg-green-600/30 rounded-lg text-sm font-medium transition-colors"
          >
            <MessageCircleIcon className="w-4 h-4" />
            WhatsApp
          </a>
          <a
            href={`tel:${phone}`}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 rounded-lg text-sm font-medium transition-colors"
          >
            <PhoneIcon className="w-4 h-4" />
            Ligar
          </a>
          {lead.email && (
            <a
              href={`mailto:${lead.email}`}
              className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600/20 text-purple-400 hover:bg-purple-600/30 rounded-lg text-sm font-medium transition-colors"
            >
              <MailIcon className="w-4 h-4" />
              E-mail
            </a>
          )}
          {lead.vehicle && (
            <a
              href={`/vehicles/${lead.vehicle.id}`}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 text-white/70 hover:bg-white/15 rounded-lg text-sm font-medium transition-colors"
            >
              <CarIcon className="w-4 h-4" />
              {lead.vehicle.title}
              <ExternalLinkIcon className="w-3 h-3" />
            </a>
          )}
        </div>

        {/* Message */}
        {lead.message && (
          <div>
            <span className="text-xs text-white/40 block mb-1">Mensagem</span>
            <p className="text-sm text-white/70 bg-white/5 rounded-lg p-3">{lead.message}</p>
          </div>
        )}

        {/* Source & UTM */}
        <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
          <div>
            <span className="text-white/40 text-xs">Origem:</span>{' '}
            <span className="text-white/60">{lead.source === 'whatsapp' ? 'WhatsApp' : 'Formulário'}</span>
          </div>
          {hasUtm && (
            <>
              {lead.utmSource && (
                <div>
                  <span className="text-white/40 text-xs">utm_source:</span>{' '}
                  <span className="text-white/60">{lead.utmSource}</span>
                </div>
              )}
              {lead.utmMedium && (
                <div>
                  <span className="text-white/40 text-xs">utm_medium:</span>{' '}
                  <span className="text-white/60">{lead.utmMedium}</span>
                </div>
              )}
              {lead.utmCampaign && (
                <div>
                  <span className="text-white/40 text-xs">utm_campaign:</span>{' '}
                  <span className="text-white/60">{lead.utmCampaign}</span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Assignment */}
        <div className="flex items-center gap-3">
          <label className="text-xs text-white/40 shrink-0 w-24">Responsável</label>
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
          <label className="text-xs text-white/40 block mb-1">Anotações</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            onBlur={handleSaveNotes}
            rows={3}
            placeholder="Adicione observações sobre este lead..."
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-blue-500/50 resize-y"
          />
        </div>

        {isPending && <p className="text-xs text-white/30">Salvando...</p>}
      </div>
    </Modal>
  )
}
