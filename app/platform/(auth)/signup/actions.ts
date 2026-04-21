'use server'

import { auth } from '@/lib/auth'
import { db } from '@/db'
import { onboardingState } from '@/db/schema'
import { validatePassword } from '@/lib/auth/password-validation'
import { trackFunnelEvent } from '@/lib/analytics/funnel'

export type SignupState =
  | { error: string }
  | { success: true; email: string }
  | null

export async function signup(formData: FormData): Promise<SignupState> {
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!email || !password) {
    return { error: 'Preencha todos os campos' }
  }

  const passwordCheck = validatePassword(password)
  if (!passwordCheck.valid) {
    return { error: `Senha fraca: ${passwordCheck.errors.join(', ').toLowerCase()}` }
  }

  let result
  try {
    result = await auth.api.signUpEmail({
      body: { email, password, name: email.split('@')[0] },
    })
  } catch {
    return { error: 'Não foi possível criar a conta.' }
  }

  if (!result?.user) {
    return { error: 'Não foi possível criar a conta.' }
  }

  await db
    .insert(onboardingState)
    .values({ userId: result.user.id, currentStep: 1 })
    .onConflictDoNothing()

  trackFunnelEvent('signup_completed', { userId: result.user.id })

  return { success: true, email }
}
