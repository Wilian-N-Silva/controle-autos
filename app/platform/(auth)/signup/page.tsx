'use client'

import { useActionState, useEffect, useState } from 'react'
import { CheckIcon, CircleIcon, MailIcon } from 'lucide-react'
import { signup, type SignupState } from './actions'
import Button from '@/app/components/button'
import Link from 'next/link'
import {
  PASSWORD_MIN_LENGTH,
  PASSWORD_RULES,
  validatePassword,
} from '@/lib/auth/password-validation'
import { emitClientFunnelEvent } from '@/lib/analytics/client-events'

export default function SignupPage() {
  const [password, setPassword] = useState('')
  const [state, formAction, pending] = useActionState<SignupState, FormData>(
    async (_prev, formData) => {
      const result = await signup(formData)
      return result ?? null
    },
    null,
  )

  useEffect(() => {
    if (state && 'success' in state) {
      emitClientFunnelEvent({ event: 'signup_completed' })
    }
  }, [state])

  const check = validatePassword(password)
  const showRules = password.length > 0

  const inputClass =
    'bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500'
  const labelClass = 'text-sm text-white/60'

  if (state && 'success' in state) {
    return (
      <div className="h-full flex flex-col justify-center items-center px-4">
        <div className="w-full max-w-sm flex flex-col gap-6 text-center">
          <div className="mx-auto w-14 h-14 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center">
            <MailIcon className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-white">Confira seu email</h1>
            <p className="text-white/60 text-sm mt-2">
              Enviamos um link de confirmação para{' '}
              <span className="text-white">{state.email}</span>. Confirme seu email para
              acessar a plataforma.
            </p>
          </div>
          <Link href="/login" className="w-full">
            <Button type="button" className="w-full">
              Ir para login
            </Button>
          </Link>
          <p className="text-xs text-white/40">
            Não recebeu? Verifique a caixa de spam.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col justify-center items-center px-4">
      <div className="w-full max-w-sm flex flex-col gap-6">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-white">Criar conta</h1>
          <p className="text-white/50 text-sm mt-1">
            Comece a gerenciar sua revenda
          </p>
        </div>

        <form action={formAction} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className={labelClass}>Email</span>
            <input
              className={inputClass}
              type="email"
              name="email"
              placeholder="seu@email.com"
              required
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className={labelClass}>Senha</span>
            <input
              className={inputClass}
              type="password"
              name="password"
              placeholder={`Mínimo ${PASSWORD_MIN_LENGTH} caracteres`}
              minLength={PASSWORD_MIN_LENGTH}
              required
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

          {state && 'error' in state && (
            <p className="text-red-400 text-sm text-center">{state.error}</p>
          )}

          <Button
            type="submit"
            loading={pending}
            disabled={pending || !check.valid}
          >
            Criar conta
          </Button>
        </form>

        <p className="text-center text-sm text-white/40">
          Ja tem conta?{' '}
          <Link href="/login" className="text-blue-400 hover:underline">
            Entrar
          </Link>
        </p>
      </div>
    </div>
  )
}
