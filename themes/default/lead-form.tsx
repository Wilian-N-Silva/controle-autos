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
      <div className="rounded-lg border border-green-200 bg-green-50 p-5 text-center">
        <p className="font-medium text-green-700">Mensagem enviada!</p>
        <p className="mt-1 text-sm text-green-600">
          Entraremos em contato em breve.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-lg bg-zinc-50 p-4">
      <h3 className="font-semibold text-zinc-950">Enviar mensagem</h3>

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
          className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-[var(--tenant-primary-border)] focus:ring-2 focus:ring-[var(--tenant-primary-soft-strong)]"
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
          className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-[var(--tenant-primary-border)] focus:ring-2 focus:ring-[var(--tenant-primary-soft-strong)]"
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
          className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-[var(--tenant-primary-border)] focus:ring-2 focus:ring-[var(--tenant-primary-soft-strong)]"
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
        className="w-full resize-none rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-[var(--tenant-primary-border)] focus:ring-2 focus:ring-[var(--tenant-primary-soft-strong)]"
      />

      <button
        type="submit"
        disabled={status === 'submitting'}
        className="inline-flex items-center justify-center gap-2 rounded-md bg-[var(--tenant-primary)] px-6 py-3 font-medium text-[var(--tenant-on-primary)] transition-colors hover:bg-[var(--tenant-primary-hover)] hover:text-[var(--tenant-on-primary-hover)] disabled:opacity-50"
      >
        <Send className="w-4 h-4" />
        {status === 'submitting' ? 'Enviando...' : 'Enviar mensagem'}
      </button>
    </form>
  )
}
