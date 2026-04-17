import { Resend } from 'resend'
import { env } from '../env'

export const resend = new Resend(env.RESEND_API_KEY)

export const EMAIL_FROM = env.RESEND_FROM_EMAIL
export const EMAIL_FROM_BILLING = env.RESEND_BILLING_FROM_EMAIL
export const EMAIL_FROM_NEWSLETTER = env.RESEND_NEWSLETTER_FROM_EMAIL

export const EMAIL_REPLY_TO_SUPPORT = env.SUPPORT_EMAIL
export const EMAIL_REPLY_TO_BILLING = env.BILLING_EMAIL
export const EMAIL_REPLY_TO_CONTACT = env.CONTACT_EMAIL
