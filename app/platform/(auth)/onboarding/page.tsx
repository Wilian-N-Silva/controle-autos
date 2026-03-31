'use client'

import { useState, useTransition, useCallback } from 'react'
import { createTenant, checkSlug } from './actions'
import Button from '@/app/components/button'
import { fetchAddressByCep } from '@/lib/viacep'

export default function OnboardingPage() {
  const [step, setStep] = useState(0)
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  // Step 1 fields
  const [businessName, setBusinessName] = useState('')
  const [slug, setSlug] = useState('')
  const [slugStatus, setSlugStatus] = useState<
    'idle' | 'checking' | 'available' | 'taken'
  >('idle')
  const [phoneWhatsapp, setPhoneWhatsapp] = useState('')
  const [email, setEmail] = useState('')

  // Address fields
  const [cep, setCep] = useState('')
  const [cepLoading, setCepLoading] = useState(false)
  const [addressStreet, setAddressStreet] = useState('')
  const [addressNumber, setAddressNumber] = useState('')
  const [addressComplement, setAddressComplement] = useState('')
  const [addressNeighborhood, setAddressNeighborhood] = useState('')
  const [addressCity, setAddressCity] = useState('')
  const [addressState, setAddressState] = useState('')

  // Step 2 fields
  const [primaryColor, setPrimaryColor] = useState('#3b82f6')

  const inputClass =
    'bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500'
  const labelClass = 'text-sm text-white/60'

  // Auto-generate slug from business name
  const handleBusinessNameChange = useCallback(
    (value: string) => {
      setBusinessName(value)
      const generated = value
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40)
      setSlug(generated)
      setSlugStatus('idle')
    },
    [],
  )

  const handleCepChange = useCallback((value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 8)
    const formatted =
      digits.length > 5
        ? `${digits.slice(0, 5)}-${digits.slice(5)}`
        : digits
    setCep(formatted)
  }, [])

  const handleCepBlur = useCallback(async () => {
    const digits = cep.replace(/\D/g, '')
    if (digits.length !== 8) return

    setCepLoading(true)
    const data = await fetchAddressByCep(digits)
    setCepLoading(false)

    if (data) {
      setAddressStreet(data.logradouro || '')
      setAddressNeighborhood(data.bairro || '')
      setAddressCity(data.localidade || '')
      setAddressState(data.uf || '')
    }
  }, [cep])

  const handleSlugBlur = useCallback(() => {
    if (slug.length < 3) {
      setSlugStatus('idle')
      return
    }
    setSlugStatus('checking')
    checkSlug(slug).then(({ available }) => {
      setSlugStatus(available ? 'available' : 'taken')
    })
  }, [slug])

  function handleStep1Continue() {
    setError(null)
    if (!businessName.trim()) {
      setError('Nome da loja e obrigatorio')
      return
    }
    if (slug.length < 3) {
      setError('Endereco deve ter pelo menos 3 caracteres')
      return
    }
    if (slugStatus === 'taken') {
      setError('Este endereco ja esta em uso')
      return
    }
    if (!phoneWhatsapp.trim()) {
      setError('WhatsApp e obrigatorio')
      return
    }
    setStep(1)
  }

  function handleSubmit() {
    setError(null)
    const formData = new FormData()
    formData.set('businessName', businessName)
    formData.set('slug', slug)
    formData.set('phoneWhatsapp', phoneWhatsapp)
    formData.set('email', email)
    formData.set('addressCep', cep.replace(/\D/g, ''))
    formData.set('addressStreet', addressStreet)
    formData.set('addressNumber', addressNumber)
    formData.set('addressComplement', addressComplement)
    formData.set('addressNeighborhood', addressNeighborhood)
    formData.set('addressCity', addressCity)
    formData.set('addressState', addressState)
    formData.set('primaryColor', primaryColor)

    startTransition(async () => {
      const result = await createTenant(formData)
      if (result?.error) {
        setError(result.error)
      }
    })
  }

  const rootDomain =
    typeof window !== 'undefined'
      ? (process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000')
      : 'localhost:3000'

  return (
    <div className="h-full flex flex-col justify-center items-center px-4">
      <div className="w-full max-w-md flex flex-col gap-6">
        {/* Progress */}
        <div className="flex items-center justify-center gap-3">
          {['Dados da loja', 'Personalizar'].map((label, i) => (
            <div key={label} className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => i < step && setStep(i)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm transition-colors ${
                  i === step
                    ? 'bg-blue-600 text-white'
                    : i < step
                      ? 'bg-white/10 text-white/70 hover:bg-white/20 cursor-pointer'
                      : 'bg-white/5 text-white/30 cursor-default'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-xs">
                  {i + 1}
                </span>
                {label}
              </button>
              {i < 1 && (
                <div
                  className={`w-6 h-px ${i < step ? 'bg-white/30' : 'bg-white/10'}`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step 1 — Core info */}
        {step === 0 && (
          <div className="flex flex-col gap-4">
            <div className="text-center mb-2">
              <h1 className="text-2xl font-semibold text-white">
                Configure sua loja
              </h1>
              <p className="text-white/50 text-sm mt-1">
                Dados basicos da sua revenda
              </p>
            </div>

            <label className="flex flex-col gap-1">
              <span className={labelClass}>Nome da loja *</span>
              <input
                className={inputClass}
                type="text"
                placeholder="Ex: Veiculos Silva"
                value={businessName}
                onChange={(e) => handleBusinessNameChange(e.target.value)}
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className={labelClass}>Endereco do site *</span>
              <div className="flex items-center gap-0">
                <input
                  className={`${inputClass} rounded-r-none flex-1`}
                  type="text"
                  placeholder="veiculos-silva"
                  value={slug}
                  onChange={(e) => {
                    setSlug(
                      e.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9-]/g, '')
                        .slice(0, 40),
                    )
                    setSlugStatus('idle')
                  }}
                  onBlur={handleSlugBlur}
                />
                <span className="bg-white/5 border border-l-0 border-white/10 rounded-r-lg px-3 py-2.5 text-white/30 text-sm whitespace-nowrap">
                  .{rootDomain}
                </span>
              </div>
              {slugStatus === 'checking' && (
                <span className="text-xs text-white/40">Verificando...</span>
              )}
              {slugStatus === 'available' && (
                <span className="text-xs text-emerald-400">Disponivel</span>
              )}
              {slugStatus === 'taken' && (
                <span className="text-xs text-red-400">Ja esta em uso</span>
              )}
            </label>

            <label className="flex flex-col gap-1">
              <span className={labelClass}>WhatsApp *</span>
              <input
                className={inputClass}
                type="tel"
                placeholder="(11) 99999-9999"
                value={phoneWhatsapp}
                onChange={(e) => setPhoneWhatsapp(e.target.value)}
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className={labelClass}>Email da loja</span>
              <input
                className={inputClass}
                type="email"
                placeholder="contato@sualoja.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>

            {/* Address via CEP */}
            <div className="border-t border-white/10 pt-4 mt-1">
              <p className="text-sm text-white/60 mb-3">
                Endereco da loja{' '}
                <span className="text-white/30">(usado no SEO e pagina publica)</span>
              </p>

              <div className="flex flex-col gap-3">
                <label className="flex flex-col gap-1">
                  <span className={labelClass}>CEP</span>
                  <div className="flex items-center gap-2">
                    <input
                      className={`${inputClass} w-40`}
                      type="text"
                      inputMode="numeric"
                      placeholder="01001-000"
                      value={cep}
                      onChange={(e) => handleCepChange(e.target.value)}
                      onBlur={handleCepBlur}
                    />
                    {cepLoading && (
                      <span className="text-xs text-white/40">Buscando...</span>
                    )}
                    {addressCity && !cepLoading && (
                      <span className="text-xs text-emerald-400">
                        {addressCity}/{addressState}
                      </span>
                    )}
                  </div>
                </label>

                {addressCity && (
                  <>
                    <label className="flex flex-col gap-1">
                      <span className={labelClass}>Rua</span>
                      <input
                        className={inputClass}
                        type="text"
                        value={addressStreet}
                        onChange={(e) => setAddressStreet(e.target.value)}
                      />
                    </label>

                    <div className="flex gap-3">
                      <label className="flex flex-col gap-1 w-28">
                        <span className={labelClass}>Numero</span>
                        <input
                          className={inputClass}
                          type="text"
                          placeholder="123"
                          value={addressNumber}
                          onChange={(e) => setAddressNumber(e.target.value)}
                        />
                      </label>
                      <label className="flex flex-col gap-1 flex-1">
                        <span className={labelClass}>Complemento</span>
                        <input
                          className={inputClass}
                          type="text"
                          placeholder="Sala 2, Loja B..."
                          value={addressComplement}
                          onChange={(e) => setAddressComplement(e.target.value)}
                        />
                      </label>
                    </div>

                    <div className="flex gap-3">
                      <label className="flex flex-col gap-1 flex-1">
                        <span className={labelClass}>Bairro</span>
                        <input
                          className={inputClass}
                          type="text"
                          value={addressNeighborhood}
                          onChange={(e) => setAddressNeighborhood(e.target.value)}
                        />
                      </label>
                      <label className="flex flex-col gap-1 flex-1">
                        <span className={labelClass}>Cidade</span>
                        <input
                          className={`${inputClass} bg-white/3`}
                          type="text"
                          value={addressCity}
                          readOnly
                        />
                      </label>
                      <label className="flex flex-col gap-1 w-20">
                        <span className={labelClass}>UF</span>
                        <input
                          className={`${inputClass} bg-white/3`}
                          type="text"
                          value={addressState}
                          readOnly
                        />
                      </label>
                    </div>
                  </>
                )}
              </div>
            </div>

            {error && (
              <p className="text-red-400 text-sm text-center">{error}</p>
            )}

            <Button onClick={handleStep1Continue}>Continuar</Button>
          </div>
        )}

        {/* Step 2 — Customization (optional) */}
        {step === 1 && (
          <div className="flex flex-col gap-4">
            <div className="text-center mb-2">
              <h1 className="text-2xl font-semibold text-white">
                Personalizar
              </h1>
              <p className="text-white/50 text-sm mt-1">
                Opcional — voce pode ajustar depois
              </p>
            </div>

            <label className="flex flex-col gap-1">
              <span className={labelClass}>Cor principal</span>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer border border-white/10 bg-transparent"
                />
                <span className="text-white/50 text-sm">{primaryColor}</span>
              </div>
            </label>

            {error && (
              <p className="text-red-400 text-sm text-center">{error}</p>
            )}

            <div className="flex flex-row gap-3 mt-2">
              <Button variant="ghost" onClick={() => setStep(0)}>
                Voltar
              </Button>
              <Button
                onClick={handleSubmit}
                loading={pending}
                disabled={pending}
                className="flex-1"
              >
                Criar loja
              </Button>
            </div>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={pending}
              className="text-sm text-white/30 hover:text-white/50 transition-colors"
            >
              Pular e criar loja
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
