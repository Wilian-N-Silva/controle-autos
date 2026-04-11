'use server'

import { auth } from '@/lib/auth'
import { validatePassword } from '@/lib/auth/password-validation'

export async function resetPassword(formData: FormData) {
  const token = formData.get('token') as string
  const password = formData.get('password') as string

  if (!token) {
    return { error: 'Link inválido ou expirado. Solicite um novo.' }
  }

  if (!password) {
    return { error: 'Informe a nova senha' }
  }

  const passwordCheck = validatePassword(password)
  if (!passwordCheck.valid) {
    return {
      error: `Senha fraca: ${passwordCheck.errors.join(', ').toLowerCase()}`,
    }
  }

  try {
    await auth.api.resetPassword({
      body: { token, newPassword: password },
    })
  } catch (err) {
    console.error('[reset-password] error:', err)
    return { error: 'Não foi possível redefinir a senha. Solicite um novo link.' }
  }

  return { success: true }
}
