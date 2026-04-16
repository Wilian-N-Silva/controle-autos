'use client'

type ClientFunnelEvent =
  | { event: 'signup_completed'; userId?: string }
  | {
      event: 'onboarding_completed'
      tenantId?: string
      tenantSlug?: string
    }

type WindowWithTags = typeof globalThis & {
  dataLayer?: unknown[]
  fbq?: (...args: unknown[]) => void
}

export function emitClientFunnelEvent(payload: ClientFunnelEvent): void {
  if (typeof window === 'undefined') return
  const w = window as WindowWithTags

  w.dataLayer = w.dataLayer ?? []
  w.dataLayer.push(payload)

  if (typeof w.fbq !== 'function') return

  if (payload.event === 'signup_completed') {
    w.fbq('track', 'CompleteRegistration')
  } else if (payload.event === 'onboarding_completed') {
    w.fbq('trackCustom', 'OnboardingCompleted')
  }
}
