'use server'

import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { db } from '@/db'
import { onboardingState } from '@/db/schema'
import { validatePassword } from '@/lib/auth/password-validation'
import { trackFunnelEvent } from '@/lib/analytics/funnel'

export async function signup(formData: FormData) {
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

  // Create onboarding state for the new user (starts at step 1)
  await db
    .insert(onboardingState)
    .values({ userId: result.user.id, currentStep: 1 })
    .onConflictDoNothing()

  trackFunnelEvent('signup_completed', { userId: result.user.id })

  redirect('/onboarding')
}
