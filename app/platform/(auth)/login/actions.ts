'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'

export async function login(formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!email || !password) {
    return { error: 'Preencha todos os campos' }
  }

  let result
  try {
    const { headers } = await import('next/headers')
    result = await auth.api.signInEmail({
      headers: await headers(),
      body: { email, password },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : ''
    if (message.toLowerCase().includes('verif')) {
      return {
        error: 'Por favor, verifique seu email antes de fazer login.',
        verificationRequired: true,
        email,
      }
    }
    return { error: message || 'Email ou senha incorretos' }
  }

  if (!result?.user) {
    return { error: 'Email ou senha incorretos.' }
  }

  revalidatePath('/platform')
  redirect('/')
}
