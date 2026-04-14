'use client'

import { useState, useRef } from 'react'
import Link from 'next/link'
import { authClient } from '@/lib/auth-client'
import Button from '@/app/components/button'
import { X, StoreIcon, PlusIcon, ArrowLeftIcon } from 'lucide-react'

const inputClass =
  'w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500'

type Store = {
  id: string
  slug: string
  businessName: string
  logoUrl: string | null
  planTier: string
}

const PLAN_LABELS: Record<string, string> = {
  test_drive: 'Test Drive',
  start: 'Start',
  turbo: 'Turbo',
}

export default function ProfileClient({
  user,
  stores,
}: {
  user: { name: string; email: string; image: string | null }
  stores: Store[]
}) {
  const [name, setName] = useState(user.name)
  const [imageUrl, setImageUrl] = useState(user.image ?? '')
  const [imagePreview, setImagePreview] = useState(user.image ?? '')
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  async function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setMessage({ type: 'error', text: 'Formato inválido. Use JPEG, PNG ou WebP.' })
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'Arquivo muito grande. Máximo 5MB.' })
      return
    }

    setUploading(true)
    setMessage(null)

    const reader = new FileReader()
    reader.onload = (ev) => setImagePreview(ev.target?.result as string)
    reader.readAsDataURL(file)

    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/profile/upload', { method: 'POST', body: formData })

      if (!res.ok) {
        setMessage({ type: 'error', text: 'Falha ao enviar foto' })
        setImagePreview(user.image ?? '')
        setUploading(false)
        return
      }

      const { url } = await res.json()
      setImageUrl(url)
    } catch {
      setMessage({ type: 'error', text: 'Falha ao enviar foto' })
      setImagePreview(user.image ?? '')
    }

    setUploading(false)
  }

  function removeImage() {
    setImageUrl('')
    setImagePreview('')
    if (fileRef.current) fileRef.current.value = ''
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setMessage(null)

    try {
      await authClient.updateUser({
        name: name.trim(),
        image: imageUrl || undefined,
      })
      setMessage({ type: 'success', text: 'Perfil salvo com sucesso' })
    } catch {
      setMessage({ type: 'error', text: 'Erro ao salvar perfil' })
    }

    setSaving(false)
  }

  const initials = name
    ? name
        .split(' ')
        .map((w) => w[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : '?'

  return (
    <div className="flex items-center justify-center min-h-dvh p-6">
      <div className="w-full max-w-lg flex flex-col gap-8">
        {/* Back link */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-white/40 hover:text-white/70 transition-colors w-fit"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Voltar ao dashboard
        </Link>

        {/* Profile form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-6 bg-white/5 border border-white/10 rounded-2xl p-6">
          <div>
            <h1 className="text-xl font-semibold">Meu perfil</h1>
            <p className="text-sm text-white/40 mt-1">
              Suas informações pessoais e foto.
            </p>
          </div>

          {/* Avatar */}
          <div className="flex items-center gap-4">
            {imagePreview ? (
              <div className="relative">
                <img
                  src={imagePreview}
                  alt="Avatar"
                  className="w-16 h-16 rounded-full object-cover bg-white/5 border border-white/10"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                >
                  <X className="w-3 h-3 text-white" />
                </button>
              </div>
            ) : (
              <div className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center text-lg font-medium text-white">
                {initials}
              </div>
            )}
            <div>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
              >
                {uploading ? 'Enviando...' : 'Alterar foto'}
              </button>
              <p className="text-xs text-white/30 mt-0.5">JPEG, PNG ou WebP. Máximo 5MB.</p>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="hidden"
            />
          </div>

          {/* Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm text-white/60">Nome</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Seu nome"
              className={inputClass}
            />
          </div>

          {/* Email (read-only) */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm text-white/60">E-mail</label>
            <input
              type="email"
              value={user.email}
              disabled
              className={`${inputClass} opacity-50 cursor-not-allowed`}
            />
            <p className="text-xs text-white/30">O e-mail não pode ser alterado.</p>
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

        {/* Stores */}
        <div className="flex flex-col gap-4 bg-white/5 border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Minhas unidades</h2>
              <p className="text-sm text-white/40 mt-0.5">
                Lojas vinculadas à sua conta.
              </p>
            </div>
            <Button href="/onboarding?new=1" variant="outline" size="sm">
              <PlusIcon className="w-4 h-4 mr-1.5" />
              Nova unidade
            </Button>
          </div>

          {stores.length === 0 ? (
            <p className="text-sm text-white/30 py-4 text-center">
              Nenhuma unidade cadastrada.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {stores.map((store) => (
                <Link
                  key={store.id}
                  href="/"
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/8 border border-white/10 transition-colors"
                >
                  {store.logoUrl ? (
                    <img
                      src={store.logoUrl}
                      alt={store.businessName}
                      className="w-10 h-10 rounded-lg object-contain bg-white/5"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center">
                      <StoreIcon className="w-5 h-5 text-white/40" />
                    </div>
                  )}
                  <div className="flex-1">
                    <p className="text-sm font-medium">{store.businessName}</p>
                    <p className="text-xs text-white/40">{store.slug}</p>
                  </div>
                  <span className="text-xs bg-white/10 px-2 py-0.5 rounded-full text-white/50">
                    {PLAN_LABELS[store.planTier] ?? store.planTier}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
