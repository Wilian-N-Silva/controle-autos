'use client'

import { useState } from 'react'
import { authClient } from '@/lib/auth-client'
import Button from '@/app/components/button'

const inputClass =
  'w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500'

export default function UserProfileSection({
  user,
}: {
  user: { name: string; email: string; image: string | null }
}) {
  const [name, setName] = useState(user.name)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setMessage(null)

    try {
      await authClient.updateUser({ name: name.trim() })
      setMessage({ type: 'success', text: 'Perfil salvo com sucesso' })
    } catch {
      setMessage({ type: 'error', text: 'Erro ao salvar perfil' })
    }

    setSaving(false)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div>
        <h2 className="text-lg font-semibold">Meu perfil</h2>
        <p className="text-sm text-white/40">
          Seu nome e informações pessoais.
        </p>
      </div>

      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm text-white/60">Nome</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Seu nome"
            className={inputClass}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm text-white/60">E-mail</label>
          <input
            type="email"
            value={user.email}
            disabled
            className={`${inputClass} opacity-50 cursor-not-allowed`}
          />
          <p className="text-xs text-white/30">O e-mail não pode ser alterado.</p>
        </div>
      </div>

      {message && (
        <p className={`text-sm ${message.type === 'success' ? 'text-green-400' : 'text-red-400'}`}>
          {message.text}
        </p>
      )}

      <Button type="submit" loading={saving} className="self-start">
        Salvar
      </Button>
    </form>
  )
}
