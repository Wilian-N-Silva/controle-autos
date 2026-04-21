'use server'

import { auth } from '@/lib/auth'

const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000'
const protocol = rootDomain.includes('localhost') ? 'http' : 'https'
const APP_BASE_URL = `${protocol}://app.${rootDomain}`

export async function requestPasswordReset(formData: FormData) {
  const email = formData.get('email') as string

  if (!email) {
    return { error: 'Informe seu email' }
  }

  try {
    await auth.api.requestPasswordReset({
      body: {
        email,
        redirectTo: `${APP_BASE_URL}/reset-password`,
      },
    })
  } catch (err) {
    console.error('[forgot-password] request error:', err)
  }

  return { success: true }
}
