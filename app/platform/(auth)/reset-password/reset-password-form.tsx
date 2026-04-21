'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CheckIcon, CircleIcon } from 'lucide-react'
import Button from '@/app/components/button'
import {
  PASSWORD_MIN_LENGTH,
  PASSWORD_RULES,
  validatePassword,
} from '@/lib/auth/password-validation'

type State = { error?: string; success?: boolean } | null

export default function ResetPasswordForm({ token }: { token: string }) {
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)
  const [state, setState] = useState<State>(null)

  const check = validatePassword(password)
  const showRules = password.length > 0
  const success = state?.success === true

  async function handleReset(e: React.FormEvent) {
    e.preventDefault()
    setPending(true)
    setState(null)
    try {
      const { authClient } = await import('@/lib/auth-client')
      const res = await authClient.resetPassword({
        newPassword: password,
        token: token,
      })
      if (res.error) {
        setState({ error: res.error.message || 'Falha ao redefinir a senha' })
      } else {
        setState({ success: true })
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Ocorreu um erro'
      setState({ error: message })
    } finally {
      setPending(false)
    }
  }

  const inputClass =
    'bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500'
  const labelClass = 'text-sm text-white/60'

  if (success) {
    return (
      <div className="h-full flex flex-col justify-center items-center px-4">
        <div className="w-full max-w-sm flex flex-col gap-6 text-center">
          <div>
            <h1 className="text-2xl font-semibold text-white">
              Senha redefinida
            </h1>
            <p className="text-white/50 text-sm mt-1">
              Sua senha foi atualizada com sucesso.
            </p>
          </div>
          <Link
            href="/login"
            className="text-blue-400 hover:underline text-sm"
          >
            Ir para o login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col justify-center items-center px-4">
      <div className="w-full max-w-sm flex flex-col gap-6">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-white">Nova senha</h1>
          <p className="text-white/50 text-sm mt-1">
            Escolha uma senha forte para sua conta
          </p>
        </div>

        <form onSubmit={handleReset} className="flex flex-col gap-4">

          <label className="flex flex-col gap-1">
            <span className={labelClass}>Nova senha</span>
            <input
              className={inputClass}
              type="password"
              name="password"
              placeholder={`Mínimo ${PASSWORD_MIN_LENGTH} caracteres`}
              minLength={PASSWORD_MIN_LENGTH}
              required
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          {showRules && (
            <ul className="flex flex-col gap-1 text-xs">
              {PASSWORD_RULES.map((rule) => {
                const passed = rule.test(password)
                return (
                  <li
                    key={rule.key}
                    className={`flex items-center gap-2 ${
                      passed ? 'text-emerald-400' : 'text-white/40'
                    }`}
                  >
                    {passed ? (
                      <CheckIcon className="w-3.5 h-3.5" />
                    ) : (
                      <CircleIcon className="w-3.5 h-3.5" />
                    )}
                    {rule.label}
                  </li>
                )
              })}
            </ul>
          )}

          {state?.error && (
            <p className="text-red-400 text-sm text-center">{state.error}</p>
          )}

          <Button
            type="submit"
            loading={pending}
            disabled={pending || !check.valid}
          >
            Redefinir senha
          </Button>
        </form>

        <p className="text-center text-sm text-white/40">
          <Link href="/login" className="text-blue-400 hover:underline">
            Voltar para o login
          </Link>
        </p>
      </div>
    </div>
  )
}
