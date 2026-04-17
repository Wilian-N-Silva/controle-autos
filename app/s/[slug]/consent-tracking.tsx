'use client'

import { useEffect, useState } from 'react'
import TrackingScripts from './tracking-scripts'
import type { TenantConfig } from '@/types/tenant-config'

const CONSENT_COOKIE = 'ca_marketing_consent'
const COOKIE_MAX_AGE = 180 * 24 * 60 * 60

function readConsent(): 'granted' | 'denied' | null {
  if (typeof document === 'undefined') return null
  const match = document.cookie
    .split('; ')
    .find((part) => part.startsWith(`${CONSENT_COOKIE}=`))
  const value = match?.split('=')[1]
  return value === 'granted' || value === 'denied' ? value : null
}

function writeConsent(value: 'granted' | 'denied') {
  document.cookie = `${CONSENT_COOKIE}=${value}; Max-Age=${COOKIE_MAX_AGE}; Path=/; SameSite=Lax`
}

export default function ConsentTracking({ config }: { config: TenantConfig }) {
  const [consent, setConsent] = useState<'granted' | 'denied' | null>(null)
  const hasMarketingTags = Boolean(config.gtmId || config.gaId || config.metaPixelId)

  useEffect(() => {
    const id = window.setTimeout(() => setConsent(readConsent()), 0)
    return () => window.clearTimeout(id)
  }, [])

  if (!hasMarketingTags) return null

  function decide(value: 'granted' | 'denied') {
    writeConsent(value)
    setConsent(value)
  }

  return (
    <>
      {consent === 'granted' && <TrackingScripts config={config} />}
      {consent === null && (
        <div className="fixed inset-x-3 bottom-3 z-[80] mx-auto max-w-4xl rounded-lg border border-gray-200 bg-white p-4 shadow-2xl sm:flex sm:items-center sm:justify-between sm:gap-4">
          <div>
            <p className="text-sm font-semibold text-gray-900">Privacidade e anuncios</p>
            <p className="mt-1 text-sm text-gray-600">
              Esta vitrine pode usar cookies de marketing para medir visitas e melhorar campanhas.
            </p>
          </div>
          <div className="mt-3 flex gap-2 sm:mt-0">
            <button
              type="button"
              onClick={() => decide('denied')}
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Recusar
            </button>
            <button
              type="button"
              onClick={() => decide('granted')}
              className="rounded-lg px-4 py-2 text-sm font-semibold text-white"
              style={{ backgroundColor: 'var(--tenant-primary)' }}
            >
              Aceitar
            </button>
          </div>
        </div>
      )}
    </>
  )
}
