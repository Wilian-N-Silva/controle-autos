import { createAuthClient } from 'better-auth/react'
import { twoFactorClient } from 'better-auth/client/plugins'

const rawDomain = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_APP_DOMAIN || 'localhost:3000'
const protocol = rawDomain.includes('localhost') ? 'http' : 'https'
const baseURL = rawDomain.startsWith('http') ? rawDomain : `${protocol}://${rawDomain}`

export const authClient = createAuthClient({
  baseURL,
  plugins: [
    twoFactorClient({
      twoFactorPage: '/login?step=2fa',
    }),
  ],
})
