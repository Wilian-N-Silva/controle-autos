import Button from '@/app/components/button'
import { ToggleButton } from '@/app/components/toggle'

import type { VehicleInsert } from '@/types'
import { useState } from 'react'

type StepPricingProps = {
  onUpdate: (fields: Partial<VehicleInsert>) => void
  onNext: () => void
  onBack: () => void
  initialData?: Partial<VehicleInsert> | null
}

const DETAILS_OPTIONS = [
  'Único dono',
  'IPVA pago',
  'Licenciado',
  'Garantia de fábrica',
  'Adaptado para deficiente',
  'Todas as revisões em concessionária',
  'Aceita troca',
  'Veículo de colecionador',
  'Veículo financiado',
  'Passagem por leilão',
]

const FUEL_OPTIONS: { value: string; label: string }[] = [
  { value: 'flex', label: 'Flex' },
  { value: 'gasoline', label: 'Gasolina' },
  { value: 'ethanol', label: 'Etanol' },
  { value: 'diesel', label: 'Diesel' },
  { value: 'electric', label: 'Elétrico' },
  { value: 'hybrid', label: 'Híbrido' },
  { value: 'gas_ngv', label: 'GNV' },
]

const TRANSMISSION_OPTIONS: { value: string; label: string }[] = [
  { value: 'manual', label: 'Manual' },
  { value: 'automatic', label: 'Automático' },
  { value: 'automated', label: 'Automatizado' },
  { value: 'cvt', label: 'CVT' },
]

export default function StepPricing({
  onUpdate,
  onNext,
  onBack,
  initialData,
}: StepPricingProps) {
  const [price, setPrice] = useState<string>(
    initialData?.price ? formatCurrency(initialData.price) : '',
  )
  const [promotionalPrice, setPromotionalPrice] = useState<string>(
    initialData?.promotionalPrice
      ? formatCurrency(initialData.promotionalPrice)
      : '',
  )
  const [usage, setUsage] = useState<string>(
    initialData?.usageValue != null
      ? initialData.usageValue.toLocaleString('pt-BR')
      : '',
  )
  const [color, setColor] = useState<string>(initialData?.color ?? '')
  const [fuelType, setFuelType] = useState<string>(initialData?.fuelType ?? '')
  const [transmissionType, setTransmissionType] = useState<string>(
    initialData?.transmissionType ?? '',
  )
  const [armored, setArmored] = useState<boolean>(initialData?.armored ?? false)
  const [details, setDetails] = useState<string[]>(
    (initialData?.details as string[]) ?? [],
  )

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  function validate(): boolean {
    const errors: Record<string, string> = {}
    if (!price || !price.replace(/\D/g, ''))
      errors.price = 'Preço é obrigatório'
    if (promotionalPrice.replace(/\D/g, '') && price.replace(/\D/g, '')) {
      const priceValue = Number(price.replace(/\D/g, ''))
      const promotionalValue = Number(promotionalPrice.replace(/\D/g, ''))
      if (promotionalValue >= priceValue) {
        errors.promotionalPrice =
          'O preço com desconto deve ser menor que o preço'
      }
    }
    if (!usage || !usage.replace(/\D/g, ''))
      errors.usage = 'Quilometragem é obrigatória'
    if (!color.trim()) errors.color = 'Cor é obrigatória'
    if (!fuelType) errors.fuelType = 'Selecione o combustível'
    if (!transmissionType) errors.transmissionType = 'Selecione o câmbio'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  function handleContinue() {
    if (!validate()) return

    const priceDigits = price.replace(/\D/g, '')
    const promotionalDigits = promotionalPrice.replace(/\D/g, '')
    const usageDigits = usage.replace(/\D/g, '')

    onUpdate({
      price: priceDigits ? String(Number(priceDigits) / 100) : undefined,
      promotionalPrice: promotionalDigits
        ? String(Number(promotionalDigits) / 100)
        : null,
      usageValue: usageDigits ? Number(usageDigits) : undefined,
      color: color || undefined,
      fuelType: (fuelType || undefined) as VehicleInsert['fuelType'],
      transmissionType: (transmissionType ||
        undefined) as VehicleInsert['transmissionType'],
      armored,
      details,
    })
    onNext()
  }

  function formatCurrency(value: string): string {
    const digits = value.replace(/\D/g, '')
    if (!digits) return ''
    const number = Number(digits) / 100
    return number.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    })
  }

  function formatKm(value: string): string {
    const digits = value.replace(/\D/g, '')
    if (!digits) return ''
    return Number(digits).toLocaleString('pt-BR')
  }

  function toggleDetail(detail: string) {
    setDetails((prev) =>
      prev.includes(detail)
        ? prev.filter((d) => d !== detail)
        : [...prev, detail],
    )
  }

  const errorClass = 'text-red-400 text-xs mt-0.5'

  return (
    <div className="flex flex-col gap-8 w-full max-w-2xl mx-auto">
      {/* Price & Usage */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <label className="flex flex-col gap-1">
          <span className="text-sm text-white/60">Preço *</span>
          <input
            className="bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500"
            type="tel"
            placeholder="R$ 0,00"
            value={price}
            onChange={(e) => setPrice(formatCurrency(e.target.value))}
          />
          {fieldErrors.price && (
            <span className={errorClass}>{fieldErrors.price}</span>
          )}
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm text-white/60">Preço com desconto</span>
          <input
            className="bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500"
            type="tel"
            placeholder="R$ 0,00"
            value={promotionalPrice}
            onChange={(e) => setPromotionalPrice(formatCurrency(e.target.value))}
          />
          {fieldErrors.promotionalPrice && (
            <span className={errorClass}>{fieldErrors.promotionalPrice}</span>
          )}
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm text-white/60">Quilometragem *</span>
          <input
            className="bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500"
            type="tel"
            placeholder="0"
            value={usage}
            onChange={(e) => setUsage(formatKm(e.target.value))}
          />
          {fieldErrors.usage && (
            <span className={errorClass}>{fieldErrors.usage}</span>
          )}
        </label>
      </div>

      {/* Color */}
      <label className="flex flex-col gap-1">
        <span className="text-sm text-white/60">Cor *</span>
        <input
          className="bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500"
          type="text"
          placeholder="Ex: Preto, Branco, Prata"
          value={color}
          onChange={(e) => setColor(e.target.value)}
        />
        {fieldErrors.color && (
          <span className={errorClass}>{fieldErrors.color}</span>
        )}
      </label>

      {/* Fuel & Transmission */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="flex flex-col gap-1">
          <span className="text-sm text-white/60">Combustível *</span>
          <select
            className="bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-blue-500"
            value={fuelType}
            onChange={(e) => setFuelType(e.target.value)}
          >
            <option value="" className="bg-neutral-900">
              Selecione
            </option>
            {FUEL_OPTIONS.map((opt) => (
              <option
                key={opt.value}
                value={opt.value}
                className="bg-neutral-900"
              >
                {opt.label}
              </option>
            ))}
          </select>
          {fieldErrors.fuelType && (
            <span className={errorClass}>{fieldErrors.fuelType}</span>
          )}
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm text-white/60">Câmbio *</span>
          <select
            className="bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-blue-500"
            value={transmissionType}
            onChange={(e) => setTransmissionType(e.target.value)}
          >
            <option value="" className="bg-neutral-900">
              Selecione
            </option>
            {TRANSMISSION_OPTIONS.map((opt) => (
              <option
                key={opt.value}
                value={opt.value}
                className="bg-neutral-900"
              >
                {opt.label}
              </option>
            ))}
          </select>
          {fieldErrors.transmissionType && (
            <span className={errorClass}>{fieldErrors.transmissionType}</span>
          )}
        </label>
      </div>

      {/* Armored */}
      <label className="flex items-center gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={armored}
          onChange={(e) => setArmored(e.target.checked)}
          className="w-4 h-4 rounded border-white/20 bg-white/5 accent-blue-600"
        />
        <span className="text-sm text-white/70">Veículo blindado</span>
      </label>

      {/* Details toggles */}
      <div className="flex flex-col gap-2">
        <span className="text-sm text-white/60">Detalhes</span>
        <div className="flex flex-wrap gap-3">
          {DETAILS_OPTIONS.map((detail) => (
            <ToggleButton
              key={detail}
              pressed={details.includes(detail)}
              onPressedChange={() => toggleDetail(detail)}
            >
              {detail}
            </ToggleButton>
          ))}
        </div>
      </div>

      <div className="flex flex-row gap-4 justify-center">
        <Button variant="ghost" onClick={onBack}>
          Voltar
        </Button>
        <Button onClick={handleContinue}>Continuar</Button>
      </div>
    </div>
  )
}
