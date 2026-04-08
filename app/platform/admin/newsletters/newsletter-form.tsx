'use client'

import { useState, useTransition } from 'react'
import { sendNewsletter, type AudienceFilter } from './actions'

const audienceOptions: { label: string; filter: AudienceFilter }[] = [
  { label: 'Todos', filter: { type: 'all' } },
  { label: 'Plano Test-drive', filter: { type: 'plan', value: 'test_drive' } },
  { label: 'Plano Start', filter: { type: 'plan', value: 'start' } },
  { label: 'Plano Turbo', filter: { type: 'plan', value: 'turbo' } },
  { label: 'Status: Ativo', filter: { type: 'status', value: 'active' } },
  { label: 'Status: Trialing', filter: { type: 'status', value: 'trialing' } },
  { label: 'Status: Inadimplente', filter: { type: 'status', value: 'past_due' } },
]

export default function NewsletterForm() {
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [audienceIdx, setAudienceIdx] = useState(0)
  const [showPreview, setShowPreview] = useState(false)
  const [result, setResult] = useState<{
    success: boolean
    message: string
  } | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleSend() {
    if (!subject.trim() || !body.trim()) return

    startTransition(async () => {
      const res = await sendNewsletter({
        subject: subject.trim(),
        body: body.trim(),
        audience: audienceOptions[audienceIdx].filter,
      })

      if (res.success) {
        setResult({
          success: true,
          message: `Newsletter enviada para ${res.recipientCount} destinatário(s).`,
        })
        setSubject('')
        setBody('')
        setShowPreview(false)
      } else {
        setResult({
          success: false,
          message: res.error ?? 'Erro ao enviar newsletter.',
        })
      }
    })
  }

  return (
    <div className="space-y-4">
      {result && (
        <div
          className={`px-4 py-3 rounded-lg text-sm ${
            result.success
              ? 'bg-green-500/10 text-green-400 border border-green-500/20'
              : 'bg-red-500/10 text-red-400 border border-red-500/20'
          }`}
        >
          {result.message}
        </div>
      )}

      {/* Audience */}
      <div>
        <label className="block text-sm text-white/60 mb-1.5">
          Audiência
        </label>
        <select
          value={audienceIdx}
          onChange={(e) => setAudienceIdx(Number(e.target.value))}
          className="w-full bg-nocturne-800 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500/50"
        >
          {audienceOptions.map((opt, i) => (
            <option key={i} value={i}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Subject */}
      <div>
        <label className="block text-sm text-white/60 mb-1.5">Assunto</label>
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Ex: Novidades de abril no Controle.autos"
          className="w-full bg-nocturne-800 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/50"
        />
      </div>

      {/* Body */}
      <div>
        <label className="block text-sm text-white/60 mb-1.5">
          Conteúdo (Markdown)
        </label>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={12}
          placeholder="Escreva o conteúdo da newsletter em Markdown..."
          className="w-full bg-nocturne-800 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/50 font-mono resize-y"
        />
      </div>

      {/* Preview toggle */}
      {body.trim() && (
        <button
          onClick={() => setShowPreview(!showPreview)}
          className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
        >
          {showPreview ? 'Ocultar prévia' : 'Ver prévia'}
        </button>
      )}

      {showPreview && body.trim() && (
        <div className="bg-white rounded-lg p-6 text-nocturne-900">
          <h2 className="text-lg font-bold mb-4">{subject || '(sem assunto)'}</h2>
          <div className="prose prose-sm max-w-none">
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
              {body}
            </pre>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-3 pt-2">
        <button
          onClick={handleSend}
          disabled={isPending || !subject.trim() || !body.trim()}
          className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
        >
          {isPending ? 'Enviando...' : 'Enviar newsletter'}
        </button>
        <span className="text-xs text-white/40">
          Para: {audienceOptions[audienceIdx].label}
        </span>
      </div>
    </div>
  )
}
