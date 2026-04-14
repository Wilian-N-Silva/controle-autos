'use client'

import { useActionState } from 'react'
import Button from '@/app/components/button'
import { submitSupportTicket, type SupportActionState } from './actions'

const initialState: SupportActionState = {}

export default function SupportForm() {
  const [state, formAction, pending] = useActionState(
    submitSupportTicket,
    initialState,
  )

  const inputClass =
    'w-full px-4 py-2 bg-nocturne-800 border border-white/10 rounded-lg outline-none'

  if (state.ok) {
    return (
      <div className="flex flex-col gap-3 p-6 rounded-2xl bg-white/5 border border-white/10">
        <h2 className="text-xl font-bold">Recebemos sua mensagem</h2>
        <p className="text-white/70 text-sm">
          Nosso time vai responder no email cadastrado na sua conta. O prazo
          médio de resposta é de 1 dia útil.
        </p>
      </div>
    )
  }

  return (
    <form
      action={formAction}
      className="flex flex-col gap-6 p-6 rounded-2xl bg-white/5 border border-white/10"
    >
      <div>
        <h2 className="text-xl font-bold">Abrir chamado</h2>
        <p className="text-white/60 text-sm mt-1">
          Dúvidas, bugs ou pedidos. Respondemos no email da sua conta.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-white/60">Assunto</span>
          <input
            type="text"
            name="subject"
            className={inputClass}
            maxLength={200}
            required
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-white/60">Mensagem</span>
          <textarea
            name="message"
            className={`${inputClass} min-h-[160px] resize-y`}
            maxLength={5000}
            required
          />
        </label>

        {state.error && <p className="text-red-400 text-sm">{state.error}</p>}

        <Button type="submit" disabled={pending} className="w-fit">
          {pending ? 'Enviando...' : 'Enviar'}
        </Button>
      </div>
    </form>
  )
}
