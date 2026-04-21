import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { nextCookies } from 'better-auth/next-js'
import { twoFactor } from 'better-auth/plugins'
import { db } from '@/db'
import * as authSchema from '@/db/schema/auth-schema'
import { PASSWORD_MIN_LENGTH } from '@/lib/auth/password-validation'
import { sendResetPasswordEmail } from '@/lib/resend/send-reset-password'
import { sendVerificationEmail } from '@/lib/resend/send-verification-email'

const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000'
const protocol = rootDomain.includes('localhost') ? 'http' : 'https'

const RESET_PASSWORD_TOKEN_EXPIRES_IN_SECONDS = 60 * 60

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: authSchema,
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: PASSWORD_MIN_LENGTH,
    resetPasswordTokenExpiresIn: RESET_PASSWORD_TOKEN_EXPIRES_IN_SECONDS,
    revokeSessionsOnPasswordReset: true,
    requireEmailVerification: true,
    sendResetPassword: async ({ user, url }) => {
      await sendResetPasswordEmail({
        to: user.email,
        resetUrl: url,
        expiresInMinutes: Math.round(
          RESET_PASSWORD_TOKEN_EXPIRES_IN_SECONDS / 60,
        ),
      })
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url, token }) => {
      await sendVerificationEmail({
        to: user.email,
        url,
      })
    },
  },
  trustedOrigins: [
    `${protocol}://${rootDomain}`,
    `${protocol}://app.${rootDomain}`,
  ],
  rateLimit: {
    enabled: true,
    storage: 'database',
    window: 60,
    max: 100,
    customRules: {
      '/sign-in/email': { window: 60, max: 5 },
      '/sign-up/email': { window: 60, max: 5 },
      '/forget-password': { window: 60, max: 3 },
      '/reset-password': { window: 60, max: 5 },
      '/two-factor/verify-totp': { window: 60, max: 5 },
    },
  },
  advanced: {
    database: {
      generateId: () => crypto.randomUUID(),
    },
  },
  plugins: [
    nextCookies(),
    twoFactor({
      issuer: 'Controle Autos',
    }),
  ],
})
