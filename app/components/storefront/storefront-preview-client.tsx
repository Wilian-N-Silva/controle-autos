'use client'

import { useMemo, useRef, useState } from 'react'
import {
  ImageIcon,
  LinkIcon,
  MessageCircleIcon,
  PaletteIcon,
  PhoneIcon,
  UploadIcon,
  XIcon,
} from 'lucide-react'
import { buildStorefrontThemeStyle } from '@/lib/storefront/theme'
import StorefrontHomeView from './storefront-home-view'
import StorefrontVehicleDetailView from './storefront-vehicle-detail-view'
import { StorefrontFooter, StorefrontHeader } from './storefront-chrome'
import type { StorefrontTenant, StorefrontVehicle } from './types'

type PreviewView = 'home' | 'detail'

type StorefrontPreviewClientProps = {
  initialColor?: string
  initialLogoUrl?: string
  initialBusinessName?: string
}

function normalizeColorInput(value: string): string {
  const input = value.trim()
  const match = input.match(/^#?([0-9a-f]{6}|[0-9a-f]{3})$/i)
  if (!match) return '#2563eb'

  const raw = match[1]
  if (raw.length === 3) {
    return `#${raw
      .split('')
      .map((char) => `${char}${char}`)
      .join('')}`.toLowerCase()
  }

  return `#${raw}`.toLowerCase()
}

const SAMPLE_VEHICLES: StorefrontVehicle[] = [
  {
    id: 'preview-1',
    slug: 'toyota-corolla-xei-2024',
    title: 'Toyota Corolla XEi 2.0 Flex',
    brand: 'Toyota',
    model: 'Corolla',
    version: 'XEi 2.0',
    status: 'available',
    featured: true,
    photos: [
      'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1400&q=80',
    ],
    yearManufacture: 2023,
    yearModel: 2024,
    usageValue: 18200,
    usageUnitType: 'km',
    fuelType: 'flex',
    transmissionType: 'automatic',
    color: 'Prata',
    armored: false,
    price: '154900',
    promotionalPrice: '149900',
    aiDescription:
      'Sedan completo, revisado e pronto para entrega. Boa opcao para quem busca conforto, consumo equilibrado e valorizacao na revenda.',
    options: ['Camera de re', 'Piloto automatico', 'Central multimidia', 'Chave presencial'],
  },
  {
    id: 'preview-2',
    slug: 'jeep-compass-limited-2022',
    title: 'Jeep Compass Limited T270',
    brand: 'Jeep',
    model: 'Compass',
    version: 'Limited T270',
    status: 'reserved',
    featured: false,
    photos: [
      'https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=1400&q=80',
    ],
    yearManufacture: 2021,
    yearModel: 2022,
    usageValue: 42100,
    usageUnitType: 'km',
    fuelType: 'flex',
    transmissionType: 'automatic',
    color: 'Preto',
    armored: false,
    price: '139900',
    promotionalPrice: null,
    aiDescription: null,
    options: ['Banco em couro', 'Sensor de estacionamento', 'Rodas de liga leve'],
  },
  {
    id: 'preview-3',
    slug: 'honda-hrv-touring-2023',
    title: 'Honda HR-V Touring Turbo',
    brand: 'Honda',
    model: 'HR-V',
    version: 'Touring Turbo',
    status: 'available',
    featured: false,
    photos: [
      'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1400&q=80',
    ],
    yearManufacture: 2022,
    yearModel: 2023,
    usageValue: 29800,
    usageUnitType: 'km',
    fuelType: 'flex',
    transmissionType: 'cvt',
    color: 'Branco',
    armored: false,
    price: '166500',
    promotionalPrice: null,
    aiDescription: null,
    options: ['Teto solar', 'Assistente de faixa', 'Partida remota'],
  },
]

export default function StorefrontPreviewClient({
  initialColor = '#2563eb',
  initialLogoUrl = '',
  initialBusinessName = 'Auto Prime Veiculos',
}: StorefrontPreviewClientProps) {
  const [view, setView] = useState<PreviewView>('home')
  const [primaryColor, setPrimaryColor] = useState(normalizeColorInput(initialColor))
  const [businessName, setBusinessName] = useState(initialBusinessName)
  const [logoUrl, setLogoUrl] = useState(initialLogoUrl)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'reserved'>('all')
  const fileRef = useRef<HTMLInputElement>(null)

  const themeStyle = useMemo(
    () => buildStorefrontThemeStyle(primaryColor),
    [primaryColor],
  )
  const tenant: StorefrontTenant = {
    slug: 'preview',
    businessName: businessName.trim() || 'Auto Prime Veiculos',
    logoUrl: logoUrl.trim() || null,
    primaryColor,
    phoneWhatsapp: '11999998888',
    email: 'vendas@autoprime.com.br',
    addressStreet: 'Av. Brasil',
    addressNumber: '1200',
    addressCity: 'Sao Paulo',
    addressState: 'SP',
  }
  const selectedVehicle = SAMPLE_VEHICLES[0]

  function handleLogoFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') setLogoUrl(reader.result)
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-950" style={themeStyle}>
      <div className="border-b border-white/10 bg-zinc-950 px-4 py-3 text-white sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-lg font-semibold">Preview da vitrine</h1>
            <p className="text-sm text-white/55">
              Ajuste logo e cor sem depender do banco de dados.
            </p>
          </div>
          <div className="inline-flex w-fit rounded-md border border-white/10 bg-white/5 p-1">
            <button
              type="button"
              onClick={() => setView('home')}
              className={`rounded px-3 py-1.5 text-sm font-medium transition-colors ${
                view === 'home'
                  ? 'bg-white text-zinc-950'
                  : 'text-white/65 hover:text-white'
              }`}
            >
              Vitrine
            </button>
            <button
              type="button"
              onClick={() => setView('detail')}
              className={`rounded px-3 py-1.5 text-sm font-medium transition-colors ${
                view === 'detail'
                  ? 'bg-white text-zinc-950'
                  : 'text-white/65 hover:text-white'
              }`}
            >
              Detalhe
            </button>
          </div>
        </div>
      </div>

      <div className="grid min-h-[calc(100vh-73px)] lg:grid-cols-[340px_minmax(0,1fr)]">
        <aside className="border-b border-zinc-200 bg-white p-4 lg:border-b-0 lg:border-r">
          <div className="space-y-5">
            <div>
              <label className="text-sm font-medium text-zinc-800">
                Nome da loja
              </label>
              <input
                value={businessName}
                onChange={(event) => setBusinessName(event.target.value)}
                className="mt-2 h-10 w-full rounded-md border border-zinc-200 px-3 text-sm outline-none transition-colors focus:border-[var(--tenant-primary-border)] focus:ring-2 focus:ring-[var(--tenant-primary-soft-strong)]"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-zinc-800">
                <PaletteIcon className="h-4 w-4" />
                Cor principal
              </label>
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="color"
                  value={normalizeColorInput(primaryColor)}
                  onChange={(event) => setPrimaryColor(event.target.value)}
                  className="h-10 w-12 cursor-pointer rounded-md border border-zinc-200 bg-white"
                />
                <input
                  value={primaryColor}
                  onChange={(event) => setPrimaryColor(event.target.value)}
                  className="h-10 min-w-0 flex-1 rounded-md border border-zinc-200 px-3 font-mono text-sm outline-none transition-colors focus:border-[var(--tenant-primary-border)] focus:ring-2 focus:ring-[var(--tenant-primary-soft-strong)]"
                />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                <span className="rounded-md bg-[var(--tenant-primary)] px-3 py-2 text-center font-semibold text-[var(--tenant-on-primary)]">
                  Botao
                </span>
                <span className="rounded-md bg-[var(--tenant-primary-soft)] px-3 py-2 text-center font-semibold text-[var(--tenant-accent-text)]">
                  Destaque
                </span>
              </div>
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-zinc-800">
                <ImageIcon className="h-4 w-4" />
                Logo
              </label>
              <div className="mt-2 rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-3">
                {logoUrl ? (
                  <div className="flex items-center gap-3">
                    <div className="flex h-14 w-24 items-center justify-center rounded-md border border-zinc-200 bg-white p-2">
                      <img
                        src={logoUrl}
                        alt="Logo preview"
                        className="max-h-10 max-w-20 object-contain"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setLogoUrl('')}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-zinc-200 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
                      aria-label="Remover logo"
                    >
                      <XIcon className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="flex w-full items-center justify-center gap-2 rounded-md bg-white px-3 py-3 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100"
                  >
                    <UploadIcon className="h-4 w-4" />
                    Enviar logo local
                  </button>
                )}
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={handleLogoFile}
                  className="hidden"
                />
                <div className="mt-3">
                  <label className="flex items-center gap-1.5 text-xs text-zinc-500">
                    <LinkIcon className="h-3.5 w-3.5" />
                    URL da logo
                  </label>
                  <input
                    value={logoUrl.startsWith('data:') ? '' : logoUrl}
                    onChange={(event) => setLogoUrl(event.target.value)}
                    placeholder="https://..."
                    className="mt-1 h-9 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm outline-none transition-colors focus:border-[var(--tenant-primary-border)] focus:ring-2 focus:ring-[var(--tenant-primary-soft-strong)]"
                  />
                </div>
              </div>
            </div>
          </div>
        </aside>

        <section className="min-w-0 overflow-auto bg-zinc-200 p-3 sm:p-5">
          <div className="mx-auto min-h-full max-w-[1440px] overflow-hidden bg-[#f5f6f8] shadow-2xl">
            <StorefrontHeader tenant={tenant} homeHref="#" />
            {view === 'home' ? (
              <StorefrontHomeView
                tenant={tenant}
                vehicles={SAMPLE_VEHICLES}
                query={query}
                statusFilter={statusFilter}
                previewMode
                onQueryChange={setQuery}
                onStatusFilterChange={setStatusFilter}
              />
            ) : (
              <StorefrontVehicleDetailView
                tenant={tenant}
                vehicle={selectedVehicle}
                previewMode
              >
                <a
                  href="#"
                  onClick={(event) => event.preventDefault()}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-green-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-700"
                >
                  <MessageCircleIcon className="h-4 w-4" />
                  Chamar no WhatsApp
                </a>
                <a
                  href="#"
                  onClick={(event) => event.preventDefault()}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-[var(--tenant-primary)] px-5 py-3 text-sm font-semibold text-[var(--tenant-on-primary)] transition-colors hover:bg-[var(--tenant-primary-hover)] hover:text-[var(--tenant-on-primary-hover)]"
                >
                  <PhoneIcon className="h-4 w-4" />
                  Ligar agora
                </a>
                <form
                  onSubmit={(event) => event.preventDefault()}
                  className="flex flex-col gap-3 rounded-lg bg-zinc-50 p-4"
                >
                  <h3 className="font-semibold text-zinc-950">
                    Enviar mensagem
                  </h3>
                  <input
                    type="text"
                    placeholder="Seu nome *"
                    className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-[var(--tenant-primary-border)] focus:ring-2 focus:ring-[var(--tenant-primary-soft-strong)]"
                  />
                  <input
                    type="tel"
                    placeholder="WhatsApp / Telefone *"
                    className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-[var(--tenant-primary-border)] focus:ring-2 focus:ring-[var(--tenant-primary-soft-strong)]"
                  />
                  <input
                    type="email"
                    placeholder="E-mail (opcional)"
                    className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-[var(--tenant-primary-border)] focus:ring-2 focus:ring-[var(--tenant-primary-soft-strong)]"
                  />
                  <textarea
                    placeholder="Mensagem (opcional)"
                    rows={3}
                    className="w-full resize-none rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-[var(--tenant-primary-border)] focus:ring-2 focus:ring-[var(--tenant-primary-soft-strong)]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center rounded-md bg-[var(--tenant-primary)] px-5 py-3 text-sm font-semibold text-[var(--tenant-on-primary)] transition-colors hover:bg-[var(--tenant-primary-hover)] hover:text-[var(--tenant-on-primary-hover)]"
                  >
                    Enviar mensagem
                  </button>
                </form>
              </StorefrontVehicleDetailView>
            )}
            <StorefrontFooter tenant={tenant} />
          </div>
        </section>
      </div>
    </div>
  )
}
