'use client'

import { Suspense, useState } from 'react'
import Button from '@/app/components/button'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

type State = {
  error?: string
  verificationRequired?: boolean
  email?: string
} | null

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginContent />
    </Suspense>
  )
}

function LoginContent() {
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [totpCode, setTotpCode] = useState('')
  const [pending, setPending] = useState(false)
  const [state, setState] = useState<State>(null)
  
  // 'email' step or '2fa' step
  const [step, setStep] = useState<'email' | '2fa'>(
    searchParams.get('step') === '2fa' ? '2fa' : 'email',
  )

  const inputClass =
    'bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500'
  const labelClass = 'text-sm text-white/60'

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setPending(true)
    setState(null)
    
    try {
      const { authClient } = await import('@/lib/auth-client')
      const res = await authClient.signIn.email({
        email,
        password,
      })

      if (res.error) {
        if (res.error.message?.toLowerCase().includes('verif')) {
          setState({
            error: 'Por favor, verifique seu email antes de fazer login.',
            verificationRequired: true,
            email,
          })
        } else {
          setState({ error: res.error.message || 'Email ou senha incorretos' })
        }
        setPending(false)
        return
      }

      // Better Auth flags twoFactorRedirect on signIn when the account has 2FA
      // enabled — the session is partial until TOTP is verified.
      if ((res.data as { twoFactorRedirect?: boolean })?.twoFactorRedirect) {
        setStep('2fa')
        setPending(false)
        return
      }

      window.location.href = '/'
    } catch (err: unknown) {
      setState({ error: err instanceof Error ? err.message : 'Ocorreu um erro' })
      setPending(false)
    }
  }

  async function handleVerify2FA(e: React.FormEvent) {
    e.preventDefault()
    setPending(true)
    setState(null)

    try {
      const { authClient } = await import('@/lib/auth-client')
      const res = await authClient.twoFactor.verifyTotp({
        code: totpCode,
      })

      if (res.error) {
        setState({ error: res.error.message || 'Código incorreto' })
        setPending(false)
        return
      }

      window.location.href = '/'
    } catch (err: unknown) {
      setState({ error: err instanceof Error ? err.message : 'Ocorreu um erro' })
      setPending(false)
    }
  }

  if (step === '2fa') {
    return (
      <div className="h-full flex flex-col justify-center items-center px-4">
        <div className="w-full max-w-sm flex flex-col gap-6">
          <div className="text-center">
            <h1 className="text-2xl font-semibold text-white">Verificação em Duas Etapas</h1>
            <p className="text-white/50 text-sm mt-1">
              Digite o código gerado pelo seu aplicativo autenticador
            </p>
          </div>

          <form onSubmit={handleVerify2FA} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1">
              <span className={labelClass}>Código de 6 dígitos</span>
              <input
                className={`${inputClass} text-center tracking-widest font-mono text-lg`}
                type="text"
                maxLength={6}
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                required
                autoFocus
              />
            </label>

            {state?.error && (
              <p className="text-red-400 text-sm text-center">{state.error}</p>
            )}

            <div className="flex gap-2">
              <Button type="button" variant="ghost" onClick={() => setStep('email')}>
                Voltar
              </Button>
              <Button type="submit" loading={pending} disabled={pending || totpCode.length !== 6}>
                Verificar
              </Button>
            </div>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col justify-center items-center px-4">
      <div className="w-full max-w-sm flex flex-col gap-6">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-white">Entrar</h1>
          <p className="text-white/50 text-sm mt-1">
            Acesse o painel da sua revenda
          </p>
        </div>

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className={labelClass}>Email</span>
            <input
              className={inputClass}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              required
            />
          </label>

          <label className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className={labelClass}>Senha</span>
              <Link
                href="/forgot-password"
                className="text-xs text-blue-400 hover:underline"
              >
                Esqueci minha senha
              </Link>
            </div>
            <input
              className={inputClass}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Sua senha"
              required
            />
          </label>

          {state?.error && (
            <div className="flex flex-col gap-2 items-center">
              <p className="text-red-400 text-sm text-center">{state.error}</p>
              {state.verificationRequired && state.email && (
                <button
                  type="button"
                  onClick={async () => {
                    const { authClient } = await import('@/lib/auth-client')
                    await authClient.sendVerificationEmail({ email: state.email as string })
                    alert('Novo link enviado para ' + state.email)
                  }}
                  className="text-xs text-blue-400 hover:underline px-2 py-1 rounded"
                >
                  Me mande um novo link
                </button>
              )}
            </div>
          )}

          <Button type="submit" loading={pending} disabled={pending}>
            Entrar
          </Button>
        </form>

        <p className="text-center text-sm text-white/40">
          Nao tem conta?{' '}
          <Link href="/signup" className="text-blue-400 hover:underline">
            Criar conta
          </Link>
        </p>
      </div>
    </div>
  )
}

