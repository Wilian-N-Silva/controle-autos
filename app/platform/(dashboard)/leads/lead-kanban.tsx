'use client'

import { useState, useTransition } from 'react'
import {
  CalendarClockIcon,
  CarIcon,
  MessageCircleIcon,
  MessageSquareIcon,
  UserIcon,
} from 'lucide-react'
import { updateLeadStatus } from './actions'
import LeadDetailModal from './lead-detail-modal'
import type { LeadStatus } from '@/types'

type LeadCardData = {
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

const COLUMNS: { status: LeadStatus; label: string; tone: string }[] = [
  { status: 'new', label: 'Novo', tone: 'border-blue-400/40 bg-blue-500/10' },
  { status: 'in_progress', label: 'Em atendimento', tone: 'border-amber-400/40 bg-amber-500/10' },
  { status: 'converted', label: 'Ganho', tone: 'border-green-400/40 bg-green-500/10' },
  { status: 'lost', label: 'Perdido', tone: 'border-red-400/40 bg-red-500/10' },
]

function leadAge(date: Date) {
  const diffHours = Math.max(1, Math.floor((Date.now() - new Date(date).getTime()) / 3_600_000))
  if (diffHours < 24) return `${diffHours}h`
  const days = Math.floor(diffHours / 24)
  return `${days}d`
}

function shortDate(date: Date) {
  return new Date(date).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function LeadKanban({ leads }: { leads: LeadCardData[] }) {
  const [items, setItems] = useState(leads)
  const [selectedLead, setSelectedLead] = useState<LeadCardData | null>(null)
  const [isPending, startTransition] = useTransition()

  function moveLead(leadId: string, status: LeadStatus) {
    setItems((current) =>
      current.map((lead) => (lead.id === leadId ? { ...lead, status } : lead)),
    )
    startTransition(async () => {
      await updateLeadStatus(leadId, status)
    })
  }

  return (
    <>
      <div className="grid min-h-[520px] grid-cols-1 gap-4 lg:grid-cols-4">
        {COLUMNS.map((column) => {
          const columnLeads = items.filter((lead) => lead.status === column.status)

          return (
            <section
              key={column.status}
              className={`flex min-h-64 flex-col rounded-lg border ${column.tone}`}
            >
              <div className="flex items-center justify-between border-b border-white/10 px-3 py-3">
                <h2 className="text-sm font-semibold">{column.label}</h2>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-white/60">
                  {columnLeads.length}
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-3 p-3">
                {columnLeads.length === 0 ? (
                  <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-white/10 px-3 py-8 text-center text-xs text-white/35">
                    Sem leads nesta etapa
                  </div>
                ) : (
                  columnLeads.map((lead) => {
                    const phone = lead.phone.replace(/\D/g, '')

                    return (
                      <article
                        key={lead.id}
                        className="rounded-lg border border-white/10 bg-nocturne-950/80 p-3 shadow-sm"
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedLead(lead)}
                          className="block w-full text-left"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="text-sm font-semibold">{lead.name}</h3>
                              <p className="mt-0.5 text-xs text-white/45">{lead.phone}</p>
                            </div>
                            <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-white/60">
                              {leadAge(lead.createdAt)}
                            </span>
                          </div>

                          <div className="mt-3 flex flex-col gap-1.5 text-xs text-white/45">
                            {lead.vehicle && (
                              <span className="flex items-center gap-1.5">
                                <CarIcon className="h-3.5 w-3.5" />
                                {lead.vehicle.title}
                              </span>
                            )}
                            <span className="flex items-center gap-1.5">
                              <CalendarClockIcon className="h-3.5 w-3.5" />
                              Ultimo contato {shortDate(lead.updatedAt)}
                            </span>
                            {lead.assignedTo && (
                              <span className="flex items-center gap-1.5">
                                <UserIcon className="h-3.5 w-3.5" />
                                {lead.assignedTo}
                              </span>
                            )}
                            {lead.notes && (
                              <span className="flex items-center gap-1.5 text-blue-300/80">
                                <MessageSquareIcon className="h-3.5 w-3.5" />
                                Com anotacoes
                              </span>
                            )}
                          </div>
                        </button>

                        <div className="mt-3 flex items-center gap-2">
                          <a
                            href={`https://wa.me/55${phone}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-green-600/20 text-green-300 hover:bg-green-600/30"
                            title="Abrir WhatsApp"
                          >
                            <MessageCircleIcon className="h-4 w-4" />
                          </a>
                          <select
                            value={lead.status}
                            onChange={(event) =>
                              moveLead(lead.id, event.target.value as LeadStatus)
                            }
                            disabled={isPending}
                            className="min-w-0 flex-1 rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-xs text-white outline-none"
                          >
                            {COLUMNS.map((option) => (
                              <option key={option.status} value={option.status}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </article>
                    )
                  })
                )}
              </div>
            </section>
          )
        })}
      </div>

      {selectedLead && (
        <LeadDetailModal
          lead={selectedLead}
          open={Boolean(selectedLead)}
          onClose={() => setSelectedLead(null)}
        />
      )}
    </>
  )
}
