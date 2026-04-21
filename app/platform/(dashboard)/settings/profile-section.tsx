'use client'

import { useState, useRef } from 'react'
import { updateProfile } from './actions'
import Button from '@/app/components/button'
import { ExternalLink, Upload, X } from 'lucide-react'
import type { Tenant } from '@/types'

function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11)
  if (digits.length <= 2) return digits
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

const inputClass =
  'w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500'

export default function ProfileSection({ tenant }: { tenant: Tenant }) {
  const [logoUrl, setLogoUrl] = useState(tenant.logoUrl ?? '')
  const [logoPreview, setLogoPreview] = useState(tenant.logoUrl ?? '')
  const [faviconUrl, setFaviconUrl] = useState(tenant.faviconUrl ?? '')
  const [faviconPreview, setFaviconPreview] = useState(tenant.faviconUrl ?? '')
  const [primaryColor, setPrimaryColor] = useState(tenant.primaryColor ?? '#3b82f6')
  const [phoneWhatsapp, setPhoneWhatsapp] = useState(
    tenant.phoneWhatsapp ? formatPhone(tenant.phoneWhatsapp) : '',
  )
  const [email, setEmail] = useState(tenant.email ?? '')
  const socialLinks = (tenant.socialLinks ?? {}) as Record<string, string>
  const [instagram, setInstagram] = useState(socialLinks.instagram ?? '')
  const [facebook, setFacebook] = useState(socialLinks.facebook ?? '')

  const [uploadingFavicon, setUploadingFavicon] = useState(false)
  const faviconRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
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

    const reader = new FileReader()
    reader.onload = (ev) => setLogoPreview(ev.target?.result as string)
    reader.readAsDataURL(file)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('kind', 'logo')
      const res = await fetch('/api/vehicles/upload', { method: 'POST', body: formData })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        setUploadError(body.error ?? 'Falha ao enviar logo')
        setLogoPreview(tenant.logoUrl ?? '')
        setUploading(false)
        return
      }

      const { url } = await res.json()
      setLogoUrl(url)
    } catch {
      setUploadError('Falha ao enviar logo')
      setLogoPreview(tenant.logoUrl ?? '')
    }

    setUploading(false)
  }

  function removeLogo() {
    setLogoUrl('')
    setLogoPreview('')
    if (fileRef.current) fileRef.current.value = ''
  }

  async function handleFaviconChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!['image/png', 'image/x-icon', 'image/webp'].includes(file.type)) {
      setUploadError('Formato inválido. Use PNG, ICO ou WebP.')
      return
    }
    if (file.size > 1 * 1024 * 1024) {
      setUploadError('Arquivo muito grande. Máximo 1MB.')
      return
    }

    setUploadError(null)
    setUploadingFavicon(true)

    const reader = new FileReader()
    reader.onload = (ev) => setFaviconPreview(ev.target?.result as string)
    reader.readAsDataURL(file)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('kind', 'favicon')
      const res = await fetch('/api/vehicles/upload', { method: 'POST', body: formData })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        setUploadError(body.error ?? 'Falha ao enviar favicon')
        setFaviconPreview(tenant.faviconUrl ?? '')
        setUploadingFavicon(false)
        return
      }

      const { url } = await res.json()
      setFaviconUrl(url)
    } catch {
      setUploadError('Falha ao enviar favicon')
      setFaviconPreview(tenant.faviconUrl ?? '')
    }

    setUploadingFavicon(false)
  }

  function removeFavicon() {
    setFaviconUrl('')
    setFaviconPreview('')
    if (faviconRef.current) faviconRef.current.value = ''
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setMessage(null)

    const links: Record<string, string> = {}
    if (instagram.trim()) links.instagram = instagram.trim()
    if (facebook.trim()) links.facebook = facebook.trim()

    const result = await updateProfile({
      logoUrl: logoUrl || undefined,
      faviconUrl: faviconUrl || undefined,
      primaryColor,
      phoneWhatsapp: phoneWhatsapp.replace(/\D/g, '') || undefined,
      email: email.trim() || undefined,
      socialLinks: Object.keys(links).length > 0 ? links : undefined,
    })

    if (result.success) {
      setMessage({ type: 'success', text: 'Perfil salvo com sucesso' })
    } else {
      setMessage({ type: 'error', text: result.error ?? 'Erro ao salvar' })
    }

    setSaving(false)
  }

  const previewParams = new URLSearchParams()
  previewParams.set('color', primaryColor)
  previewParams.set('name', tenant.businessName)
  if (logoUrl) previewParams.set('logo', logoUrl)
  const previewHref = `/storefront-preview?${previewParams.toString()}`

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold">Perfil da unidade</h2>
          <p className="text-sm text-white/40">
            Logotipo, cores, contato e redes sociais.
          </p>
        </div>
        <a
          href={previewHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm font-medium text-white/70 transition-colors hover:border-white/20 hover:bg-white/8 hover:text-white"
        >
          <ExternalLink className="h-4 w-4" />
          Previsualizar vitrine
        </a>
      </div>

      <div className="flex flex-col gap-5">
        {/* Logo */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm text-white/60">Logotipo</label>
          {logoPreview ? (
            <div className="relative w-20 h-20">
              <img
                src={logoPreview}
                alt="Logo"
                className="w-20 h-20 rounded-lg object-contain bg-white/5 border border-white/10"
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
              className="flex items-center gap-3 w-full px-4 py-3 bg-white/5 border border-dashed border-white/20 rounded-lg text-sm text-white/50 hover:bg-white/8 hover:border-white/30 transition-colors"
            >
              <Upload className="w-5 h-5 shrink-0" />
              {uploading ? 'Enviando...' : 'Enviar logotipo'}
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/svg+xml"
            onChange={handleFileChange}
            className="hidden"
          />
          {uploadError && <p className="text-xs text-red-400">{uploadError}</p>}
        </div>

        {/* Favicon */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm text-white/60">Favicon</label>
          <p className="text-xs text-white/30">Ícone exibido na aba do navegador da sua vitrine. Use PNG, ICO ou WebP.</p>
          {faviconPreview ? (
            <div className="relative w-10 h-10">
              <img
                src={faviconPreview}
                alt="Favicon"
                className="w-10 h-10 rounded object-contain bg-white/5 border border-white/10"
              />
              <button
                type="button"
                onClick={removeFavicon}
                className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
              >
                <X className="w-3 h-3 text-white" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => faviconRef.current?.click()}
              disabled={uploadingFavicon}
              className="flex items-center gap-3 w-fit px-4 py-2 bg-white/5 border border-dashed border-white/20 rounded-lg text-sm text-white/50 hover:bg-white/8 hover:border-white/30 transition-colors"
            >
              <Upload className="w-4 h-4 shrink-0" />
              {uploadingFavicon ? 'Enviando...' : 'Enviar favicon'}
            </button>
          )}
          <input
            ref={faviconRef}
            type="file"
            accept="image/png,image/x-icon,image/webp"
            onChange={handleFaviconChange}
            className="hidden"
          />
        </div>

        {/* Color */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm text-white/60">Cor principal</label>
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

        {/* WhatsApp */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm text-white/60">WhatsApp da unidade</label>
          <input
            type="tel"
            value={phoneWhatsapp}
            onChange={(e) => setPhoneWhatsapp(formatPhone(e.target.value))}
            placeholder="(11) 99999-9999"
            className={inputClass}
          />
        </div>

        {/* Email */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm text-white/60">E-mail da unidade</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="contato@suaunidade.com.br"
            className={inputClass}
          />
        </div>

        {/* Social links */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm text-white/60">Redes sociais</label>
          <input
            type="text"
            value={instagram}
            onChange={(e) => setInstagram(e.target.value)}
            placeholder="Instagram (ex: @suaunidade)"
            className={inputClass}
          />
          <input
            type="text"
            value={facebook}
            onChange={(e) => setFacebook(e.target.value)}
            placeholder="Facebook (URL)"
            className={inputClass}
          />
        </div>
      </div>

      {message && (
        <p className={`text-sm ${message.type === 'success' ? 'text-green-400' : 'text-red-400'}`}>
          {message.text}
        </p>
      )}

      <Button type="submit" loading={saving || uploading} className="self-start">
        Salvar
      </Button>
    </form>
  )
}
