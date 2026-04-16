'use client'

import { useState } from 'react'
import { Send } from 'lucide-react'
import { submitLead } from './lead-actions'

type LeadFormProps = {
  slug: string
  vehicleId?: string
}

export default function LeadForm({ slug, vehicleId }: LeadFormProps) {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [startedAt] = useState(() => Date.now())

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setStatus('submitting')
    setErrors({})

    const form = new FormData(e.currentTarget)
    const result = await submitLead({
      slug,
      vehicleId,
      formData: {
        name: form.get('name') as string,
        phone: form.get('phone') as string,
        email: (form.get('email') as string) || undefined,
        message: (form.get('message') as string) || undefined,
        website: (form.get('website') as string) || undefined,
        startedAt,
      },
    })

    if (result.success) {
      setStatus('success')
    } else {
      setErrors(result.errors ?? {})
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 p-6 text-center">
        <p className="text-green-700 font-medium">Mensagem enviada!</p>
        <p className="text-green-600 text-sm mt-1">
          Entraremos em contato em breve.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-gray-200 p-6 flex flex-col gap-4">
      <h3 className="font-semibold text-gray-900">Enviar mensagem</h3>

      {errors.form && (
        <p className="text-xs text-red-500">{errors.form[0]}</p>
      )}

      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: '-9999px',
          width: '1px',
          height: '1px',
          overflow: 'hidden',
        }}
      >
        <input
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="flex flex-col gap-1">
        <input
          name="name"
          type="text"
          placeholder="Seu nome *"
          required
          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {errors.name && (
          <p className="text-xs text-red-500">{errors.name[0]}</p>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <input
          name="phone"
          type="tel"
          placeholder="WhatsApp / Telefone *"
          required
          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {errors.phone && (
          <p className="text-xs text-red-500">{errors.phone[0]}</p>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <input
          name="email"
          type="email"
          placeholder="E-mail (opcional)"
          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {errors.email && (
          <p className="text-xs text-red-500">{errors.email[0]}</p>
        )}
      </div>

      <textarea
        name="message"
        placeholder="Mensagem (opcional)"
        rows={3}
        maxLength={500}
        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      <button
        type="submit"
        disabled={status === 'submitting'}
        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
      >
        <Send className="w-4 h-4" />
        {status === 'submitting' ? 'Enviando...' : 'Enviar mensagem'}
      </button>
    </form>
  )
}
