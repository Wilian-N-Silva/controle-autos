'use client'

import { useState, useRef } from 'react'
import Button from '@/app/components/button'
import { Upload, X } from 'lucide-react'
import type { OnboardingData } from '../actions'

export default function StepBranding({
  data,
  onNext,
  onSkip,
}: {
  data: OnboardingData
  onNext: (data: Partial<OnboardingData>) => Promise<{ success: boolean }>
  onSkip: () => void
}) {
  const [logoUrl, setLogoUrl] = useState(data.logoUrl ?? '')
  const [logoPreview, setLogoPreview] = useState(data.logoUrl ?? '')
  const [primaryColor, setPrimaryColor] = useState(data.primaryColor ?? '#3b82f6')
  const [uploading, setUploading] = useState(false)
  const [loading, setLoading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'].includes(file.type)) {
      setUploadError('Formato inválido. Use JPEG, PNG, WebP ou SVG.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Arquivo muito grande. Máximo 5MB.')
      return
    }

    setUploadError(null)
    setUploading(true)

    // Show local preview immediately
    const reader = new FileReader()
    reader.onload = (ev) => setLogoPreview(ev.target?.result as string)
    reader.readAsDataURL(file)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('kind', 'logo')

      const res = await fetch('/api/vehicles/upload', {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        setUploadError(body.error ?? 'Falha ao enviar logo')
        setLogoPreview('')
        setUploading(false)
        return
      }

      const { url } = await res.json()
      setLogoUrl(url)
    } catch {
      setUploadError('Falha ao enviar logo')
      setLogoPreview('')
    }

    setUploading(false)
  }

  function removeLogo() {
    setLogoUrl('')
    setLogoPreview('')
    if (fileRef.current) fileRef.current.value = ''
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    await onNext({
      logoUrl: logoUrl || undefined,
      primaryColor,
    })
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold">Identidade visual</h2>
        <p className="text-sm text-white/50 mt-1">
          Personalize sua unidade. (opcional)
        </p>
      </div>

      <div className="flex flex-col gap-5">
        {/* Logo upload */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm text-white/70">Logotipo</label>

          {logoPreview ? (
            <div className="relative w-24 h-24">
              <img
                src={logoPreview}
                alt="Logo preview"
                className="w-24 h-24 rounded-lg object-contain bg-white/5 border border-white/10"
              />
              <button
                type="button"
                onClick={removeLogo}
                className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
              >
                <X className="w-3.5 h-3.5 text-white" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-3 w-full px-4 py-4 bg-white/5 border border-dashed border-white/20 rounded-lg text-sm text-white/50 hover:bg-white/8 hover:border-white/30 transition-colors"
            >
              <Upload className="w-5 h-5 shrink-0" />
              {uploading ? 'Enviando...' : 'Clique para enviar seu logo'}
            </button>
          )}

          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/svg+xml"
            onChange={handleFileChange}
            className="hidden"
          />

          {uploadError && (
            <p className="text-xs text-red-400">{uploadError}</p>
          )}
          <p className="text-xs text-white/30">JPEG, PNG, WebP ou SVG. SVG é sanitizado no upload. Máximo 5MB.</p>
        </div>

        {/* Color picker */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm text-white/70">Cor principal</label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
              className="w-10 h-10 rounded-lg cursor-pointer border border-white/10"
            />
            <span className="text-sm text-white/50">{primaryColor}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onSkip}
          className="text-sm text-white/40 hover:text-white/60 transition-colors"
        >
          Pular
        </button>
        <Button type="submit" loading={loading || uploading}>
          Continuar
        </Button>
      </div>
    </form>
  )
}
