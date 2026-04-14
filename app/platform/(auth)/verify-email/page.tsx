'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { authClient } from '@/lib/auth-client'

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<VerifyEmailFallback />}>
      <VerifyEmailContent />
    </Suspense>
  )
}

function VerifyEmailFallback() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center">
      <div className="w-12 h-12 border-4 border-blue-600/30 border-t-blue-600 rounded-full animate-spin" />
    </div>
  )
}

function VerifyEmailContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initialToken = searchParams.get('token')
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>(
    initialToken ? 'loading' : 'error',
  )
  const [errorMessage, setErrorMessage] = useState(
    initialToken ? '' : 'Token de verificação ausente na URL.',
  )

  useEffect(() => {
    const token = searchParams.get('token')
    if (!token) return

    authClient.verifyEmail({ query: { token } })
      .then((res) => {
        if (res.error) {
          setStatus('error')
          setErrorMessage(res.error.message || 'Erro ao verificar email')
        } else {
          setStatus('success')
          setTimeout(() => {
            router.push('/')
          }, 3000)
        }
      })
      .catch((err) => {
        setStatus('error')
        setErrorMessage(err.message || 'Erro inesperado')
      })
  }, [searchParams, router])

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center">
      <div className="flex flex-col items-center gap-2">
         {status === 'loading' && (
           <>
             <div className="w-12 h-12 border-4 border-blue-600/30 border-t-blue-600 rounded-full animate-spin mb-4" />
             <h1 className="text-2xl font-bold">Verificando...</h1>
             <p className="text-white/60">Aguarde enquanto verificamos seu e-mail.</p>
           </>
         )}

         {status === 'success' && (
           <>
             <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mb-4 text-white text-xl">✓</div>
             <h1 className="text-2xl font-bold">E-mail verificado!</h1>
             <p className="text-white/60">Sua conta foi verificada com sucesso. Redirecionando...</p>
           </>
         )}

         {status === 'error' && (
           <>
             <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center mb-4 text-white text-xl">!</div>
             <h1 className="text-2xl font-bold">Falha na verificação</h1>
             <p className="text-red-400">{errorMessage}</p>
             <button onClick={() => router.push('/login')} className="mt-4 px-6 py-2 bg-white/10 hover:bg-white/20 rounded-md transition-colors">
               Ir para Login
             </button>
           </>
         )}
      </div>
    </div>
  )
}
