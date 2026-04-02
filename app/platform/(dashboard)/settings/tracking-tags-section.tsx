'use client'

import { useState } from 'react'
import { updateTrackingTags } from './actions'
import Button from '@/app/components/button'
import type { TenantConfig } from '@/types'

const inputClass =
  'w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500'

export default function TrackingTagsSection({
  config,
}: {
  config: TenantConfig
}) {
  const [gtmId, setGtmId] = useState(config.gtmId ?? '')
  const [gaId, setGaId] = useState(config.gaId ?? '')
  const [metaPixelId, setMetaPixelId] = useState(config.metaPixelId ?? '')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setMessage(null)

    const result = await updateTrackingTags({ gtmId, gaId, metaPixelId })

    if (result.success) {
      setMessage({ type: 'success', text: 'Tags salvas com sucesso' })
    } else {
      setMessage({
        type: 'error',
        text: result.error ?? 'Erro ao salvar',
      })
    }

    setSaving(false)
  }

  return (
    <section className="flex flex-col gap-4 bg-white/5 rounded-xl p-6">
      <div>
        <h2 className="text-lg font-semibold">Rastreamento</h2>
        <p className="text-sm text-white/50 mt-1">
          Configure os IDs de rastreamento para sua vitrine pública.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="gtmId" className="text-sm text-white/70">
            Google Tag Manager
          </label>
          <input
            id="gtmId"
            type="text"
            value={gtmId}
            onChange={(e) => setGtmId(e.target.value)}
            placeholder="GTM-XXXXXX"
            className={inputClass}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="gaId" className="text-sm text-white/70">
            Google Analytics
          </label>
          <input
            id="gaId"
            type="text"
            value={gaId}
            onChange={(e) => setGaId(e.target.value)}
            placeholder="G-XXXXXX"
            className={inputClass}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="metaPixelId" className="text-sm text-white/70">
            Meta Pixel
          </label>
          <input
            id="metaPixelId"
            type="text"
            value={metaPixelId}
            onChange={(e) => setMetaPixelId(e.target.value)}
            placeholder="1234567890"
            className={inputClass}
          />
        </div>

        {message && (
          <p
            className={`text-sm ${message.type === 'success' ? 'text-green-400' : 'text-red-400'}`}
          >
            {message.text}
          </p>
        )}

        <div className="flex justify-end">
          <Button type="submit" loading={saving} size="sm">
            Salvar
          </Button>
        </div>
      </form>
    </section>
  )
}
