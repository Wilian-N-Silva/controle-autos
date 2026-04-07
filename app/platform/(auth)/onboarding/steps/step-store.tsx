'use client'

import { useState } from 'react'
import Button from '@/app/components/button'
import type { OnboardingData } from '../actions'

function formatCnpj(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 14)
  if (digits.length <= 2) return digits
  if (digits.length <= 5) return `${digits.slice(0, 2)}.${digits.slice(2)}`
  if (digits.length <= 8) return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5)}`
  if (digits.length <= 12) return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8)}`
  return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12)}`
}

function formatCep(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8)
  if (digits.length <= 5) return digits
  return `${digits.slice(0, 5)}-${digits.slice(5)}`
}

export default function StepStore({
  data,
  onNext,
}: {
  data: OnboardingData
  onNext: (data: Partial<OnboardingData>) => Promise<{ success: boolean; error?: string }>
}) {
  const [businessName, setBusinessName] = useState(data.businessName ?? '')
  const [documentCnpj, setDocumentCnpj] = useState(
    data.documentCnpj ? formatCnpj(data.documentCnpj) : '',
  )
  const [addressCep, setAddressCep] = useState(data.addressCep ?? '')
  const [addressStreet, setAddressStreet] = useState(data.addressStreet ?? '')
  const [addressNumber, setAddressNumber] = useState(data.addressNumber ?? '')
  const [addressComplement, setAddressComplement] = useState(data.addressComplement ?? '')
  const [addressNeighborhood, setAddressNeighborhood] = useState(data.addressNeighborhood ?? '')
  const [addressCity, setAddressCity] = useState(data.addressCity ?? '')
  const [addressState, setAddressState] = useState(data.addressState ?? '')
  const [cepLooked, setCepLooked] = useState(!!data.addressStreet)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleCepLookup(cep: string) {
    const clean = cep.replace(/\D/g, '')
    if (clean.length !== 8) return

    setCepLooked(true)

    try {
      const res = await fetch(`https://viacep.com.br/ws/${clean}/json/`)
      const result = await res.json()
      if (!result.erro) {
        setAddressStreet(result.logradouro || '')
        setAddressNeighborhood(result.bairro || '')
        setAddressCity(result.localidade || '')
        setAddressState(result.uf || '')
      }
    } catch {
      // Silent fail — user can fill manually
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const cnpjDigits = documentCnpj.replace(/\D/g, '')
    if (cnpjDigits.length !== 14) {
      setError('CNPJ deve ter 14 dígitos')
      setLoading(false)
      return
    }

    const result = await onNext({
      businessName,
      documentCnpj: cnpjDigits,
      addressCep: addressCep.replace(/\D/g, '') || undefined,
      addressStreet: addressStreet.trim() || undefined,
      addressNumber: addressNumber.trim() || undefined,
      addressComplement: addressComplement.trim() || undefined,
      addressNeighborhood: addressNeighborhood.trim() || undefined,
      addressCity: addressCity.trim() || undefined,
      addressState: addressState.trim() || undefined,
    })
    if (!result.success) {
      setError(result.error ?? 'Erro ao salvar')
    }

    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold">Dados da unidade</h2>
        <p className="text-sm text-white/50 mt-1">
          Informações básicas da sua unidade.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="businessName" className="text-sm text-white/70">
            Nome da unidade *
          </label>
          <input
            id="businessName"
            type="text"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Ex: Auto Car Veículos"
            className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="documentCnpj" className="text-sm text-white/70">
            CNPJ *
          </label>
          <input
            id="documentCnpj"
            type="text"
            value={documentCnpj}
            onChange={(e) => setDocumentCnpj(formatCnpj(e.target.value))}
            placeholder="00.000.000/0000-00"
            className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="addressCep" className="text-sm text-white/70">
            CEP *
          </label>
          <input
            id="addressCep"
            type="text"
            value={addressCep}
            onChange={(e) => {
              const formatted = formatCep(e.target.value)
              setAddressCep(formatted)
              handleCepLookup(e.target.value)
            }}
            placeholder="00000-000"
            className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            required
          />
        </div>

        {cepLooked && (
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 flex flex-col gap-1.5">
              <label className="text-sm text-white/70">Rua *</label>
              <input
                type="text"
                value={addressStreet}
                onChange={(e) => setAddressStreet(e.target.value)}
                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-white/70">Número</label>
              <input
                type="text"
                value={addressNumber}
                onChange={(e) => setAddressNumber(e.target.value)}
                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-white/70">Complemento</label>
              <input
                type="text"
                value={addressComplement}
                onChange={(e) => setAddressComplement(e.target.value)}
                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-white/70">Bairro</label>
              <input
                type="text"
                value={addressNeighborhood}
                onChange={(e) => setAddressNeighborhood(e.target.value)}
                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-white/70">Cidade / UF</label>
              <input
                type="text"
                value={`${addressCity}${addressState ? ` / ${addressState}` : ''}`}
                readOnly
                className="w-full px-4 py-2.5 bg-white/3 border border-white/10 rounded-lg text-sm text-white/50"
              />
            </div>
          </div>
        )}
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="flex justify-end">
        <Button type="submit" loading={loading}>
          Continuar
        </Button>
      </div>
    </form>
  )
}
