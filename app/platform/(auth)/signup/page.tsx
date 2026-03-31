'use client'

import { useActionState } from 'react'
import { signup } from './actions'
import Button from '@/app/components/button'
import Link from 'next/link'

export default function SignupPage() {
  const [state, formAction, pending] = useActionState(
    async (_prev: { error: string } | null, formData: FormData) => {
      const result = await signup(formData)
      return result ?? null
    },
    null,
  )

  const inputClass =
    'bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500'
  const labelClass = 'text-sm text-white/60'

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
            <span className={labelClass}>Nome</span>
            <input
              className={inputClass}
              type="text"
              name="name"
              placeholder="Seu nome"
              required
            />
          </label>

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
              placeholder="Minimo 6 caracteres"
              minLength={6}
              required
            />
          </label>

          {state?.error && (
            <p className="text-red-400 text-sm text-center">{state.error}</p>
          )}

          <Button type="submit" loading={pending} disabled={pending}>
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
