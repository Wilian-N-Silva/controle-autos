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
    result = await auth.api.signInEmail({
      body: { email, password },
    })
  } catch {
    return { error: 'Email ou senha incorretos' }
  }

  if (!result?.user) {
    return { error: 'Email ou senha incorretos' }
  }

  revalidatePath('/platform')
  redirect('/')
}
