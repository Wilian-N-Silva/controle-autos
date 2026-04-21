'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import Button from '@/app/components/button'
import { requestPasswordReset } from './actions'

type State = { error?: string; success?: boolean } | null

export default function ForgotPasswordPage() {
  const [state, formAction, pending] = useActionState(
    async (_prev: State, formData: FormData) => {
      const result = await requestPasswordReset(formData)
      return (result ?? null) as State
    },
    null,
  )

  const inputClass =
    'bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500'
  const labelClass = 'text-sm text-white/60'

  const sent = state?.success === true

  return (
    <div className="h-full flex flex-col justify-center items-center px-4">
      <div className="w-full max-w-sm flex flex-col gap-6">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-white">
            Esqueci minha senha
          </h1>
          <p className="text-white/50 text-sm mt-1">
            Informe seu email e enviaremos um link de redefinição
          </p>
        </div>

        {sent ? (
          <div className="flex flex-col gap-4 bg-white/5 border border-white/10 rounded-lg p-4 text-center">
            <p className="text-white/80 text-sm">
              Se este email estiver cadastrado, você receberá um link para
              redefinir sua senha em instantes.
            </p>
            <p className="text-white/40 text-xs">
              O link expira em 60 minutos. Verifique também a caixa de spam.
            </p>
          </div>
        ) : (
          <form action={formAction} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1">
              <span className={labelClass}>Email</span>
              <input
                className={inputClass}
                type="email"
                name="email"
                placeholder="seu@email.com"
                required
                autoFocus
              />
            </label>

            {state?.error && (
              <p className="text-red-400 text-sm text-center">{state.error}</p>
            )}

            <Button type="submit" loading={pending} disabled={pending}>
              Enviar link de redefinição
            </Button>
          </form>
        )}

        <p className="text-center text-sm text-white/40">
          Lembrou a senha?{' '}
          <Link href="/login" className="text-blue-400 hover:underline">
            Voltar para o login
          </Link>
        </p>
      </div>
    </div>
  )
}
