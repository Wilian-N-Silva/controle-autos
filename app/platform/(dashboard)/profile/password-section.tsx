'use client'

import { useState } from 'react'
import Button from '@/app/components/button'

export default function PasswordSection() {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSuccess(false)

    if (next.length < 8) {
      setError('A nova senha deve ter pelo menos 8 caracteres.')
      return
    }
    if (next !== confirm) {
      setError('A confirmação não confere com a nova senha.')
      return
    }
    if (next === current) {
      setError('A nova senha deve ser diferente da atual.')
      return
    }

    setLoading(true)
    try {
      const { authClient } = await import('@/lib/auth-client')
      const res = await authClient.changePassword({
        currentPassword: current,
        newPassword: next,
        revokeOtherSessions: true,
      })
      if (res.error) {
        setError(res.error.message || 'Falha ao alterar senha')
        return
      }
      setSuccess(true)
      setCurrent('')
      setNext('')
      setConfirm('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro inesperado')
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    'w-full max-w-sm px-4 py-2 bg-nocturne-800 border border-white/10 rounded-lg outline-none'

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-6 p-6 rounded-2xl bg-white/5 border border-white/10"
    >
      <div>
        <h2 className="text-xl font-bold">Alterar senha</h2>
        <p className="text-white/60 text-sm mt-1">
          Outras sessões ativas serão encerradas por segurança.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-white/60">Senha atual</span>
          <input
            type="password"
            className={inputClass}
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-white/60">Nova senha</span>
          <input
            type="password"
            className={inputClass}
            value={next}
            onChange={(e) => setNext(e.target.value)}
            autoComplete="new-password"
            minLength={8}
            required
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-white/60">Confirmar nova senha</span>
          <input
            type="password"
            className={inputClass}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
            minLength={8}
            required
          />
        </label>

        {error && <p className="text-red-400 text-sm">{error}</p>}
        {success && (
          <p className="text-green-400 text-sm">Senha alterada com sucesso.</p>
        )}

        <Button
          type="submit"
          disabled={!current || !next || !confirm || loading}
          className="w-fit"
        >
          {loading ? 'Alterando...' : 'Alterar senha'}
        </Button>
      </div>
    </form>
  )
}
