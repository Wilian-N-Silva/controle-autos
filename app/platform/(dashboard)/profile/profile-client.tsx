'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { authClient } from '@/lib/auth-client'
import Button from '@/app/components/button'
import { PlusIcon, StoreIcon, XIcon } from 'lucide-react'
import PasswordSection from './password-section'
import TwoFactorSection from './2fa-section'

const inputClass =
  'w-full rounded-lg border border-white/10 bg-nocturne-800 px-4 py-2.5 text-white outline-none placeholder:text-white/30 focus:border-blue-500'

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
  const [message, setMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  async function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setMessage({ type: 'error', text: 'Formato invalido. Use JPEG, PNG ou WebP.' })
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'Arquivo muito grande. Maximo 5MB.' })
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
      const res = await fetch('/api/profile/upload', {
        method: 'POST',
        body: formData,
      })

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
    <div className="flex w-full flex-col gap-6">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(320px,420px)]">
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-6 rounded-2xl border border-white/10 bg-white/5 p-6"
        >
          <div>
            <h2 className="text-xl font-semibold">Dados da conta</h2>
            <p className="mt-1 text-sm text-white/40">
              Suas informacoes pessoais, foto e email de acesso.
            </p>
          </div>

          <div className="flex items-center gap-4">
            {imagePreview ? (
              <div className="relative">
                <img
                  src={imagePreview}
                  alt="Avatar"
                  className="h-16 w-16 rounded-full border border-white/10 bg-white/5 object-cover"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 transition-colors hover:bg-red-600"
                >
                  <XIcon className="h-3 w-3 text-white" />
                </button>
              </div>
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-lg font-medium text-white">
                {initials}
              </div>
            )}
            <div>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="text-sm text-blue-400 transition-colors hover:text-blue-300"
              >
                {uploading ? 'Enviando...' : 'Alterar foto'}
              </button>
              <p className="mt-0.5 text-xs text-white/30">
                JPEG, PNG ou WebP. Maximo 5MB.
              </p>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="hidden"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-sm text-white/60">Nome</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Seu nome"
                className={inputClass}
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-sm text-white/60">E-mail</span>
              <input
                type="email"
                value={user.email}
                disabled
                className={`${inputClass} cursor-not-allowed opacity-50`}
              />
              <span className="text-xs text-white/30">
                O email nao pode ser alterado.
              </span>
            </label>
          </div>

          {message && (
            <p
              className={`text-sm ${
                message.type === 'success' ? 'text-green-400' : 'text-red-400'
              }`}
            >
              {message.text}
            </p>
          )}

          <Button type="submit" loading={saving || uploading} className="self-start">
            Salvar
          </Button>
        </form>

        <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/5 p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">Minhas unidades</h2>
              <p className="mt-0.5 text-sm text-white/40">
                Lojas vinculadas a sua conta.
              </p>
            </div>
            <Button href="/onboarding?new=1" variant="outline" size="sm">
              <PlusIcon className="mr-1.5 h-4 w-4" />
              Nova unidade
            </Button>
          </div>

          {stores.length === 0 ? (
            <p className="py-4 text-center text-sm text-white/30">
              Nenhuma unidade cadastrada.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {stores.map((store) => (
                <Link
                  key={store.id}
                  href="/"
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3 transition-colors hover:bg-white/8"
                >
                  {store.logoUrl ? (
                    <img
                      src={store.logoUrl}
                      alt={store.businessName}
                      className="h-10 w-10 rounded-lg bg-white/5 object-contain"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10">
                      <StoreIcon className="h-5 w-5 text-white/40" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {store.businessName}
                    </p>
                    <p className="truncate text-xs text-white/40">{store.slug}</p>
                  </div>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-white/50">
                    {PLAN_LABELS[store.planTier] ?? store.planTier}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <PasswordSection />
        <TwoFactorSection />
      </div>
    </div>
  )
}
