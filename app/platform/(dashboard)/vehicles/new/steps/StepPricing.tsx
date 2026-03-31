import Button from '@/app/components/button'
import { ToggleButton } from '@/app/components/Toggle'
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

export default function StepPricing({
  onUpdate,
  onNext,
  onBack,
  initialData,
}: StepPricingProps) {
  const [vehicleData, setVehicleData] = useState<Partial<VehicleInsert> | null>(
    initialData ?? null,
  )
  const [vehiclePrice, setVehiclePrice] = useState<string>('')
  const [vehicleUsage, setvehicleUsage] = useState<string>('')
  const [details, setDetails] = useState<string[]>((initialData?.details as string[]) ?? [])

  function handleContinue() {
    if (!vehicleData) return
    onUpdate(vehicleData)
    onNext()
  }

  function handleBack() {
    onBack()
  }

  function formatCurrency(value: string): string {
    const digits = value.replace(/\D/g, '')
    const number = Number(digits) / 100
    return number.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    })
  }

  function formatKm(value: string): string {
    const digits = value.replace(/\D/g, '')
    return Number(digits).toLocaleString('pt-BR')
  }

  function toggleDetail(detail: string) {
    setDetails((prev) =>
      prev.includes(detail)
        ? prev.filter((d) => d !== detail)
        : [...prev, detail],
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <input
        className="bg-white text-black"
        type="tel"
        value={vehiclePrice}
        onChange={(e) => {
          setVehiclePrice(formatCurrency(e.target.value))
        }}
      />
      <input
        className="bg-white text-black"
        type="tel"
        value={vehicleUsage}
        onChange={(e) => {
          setvehicleUsage(formatKm(e.target.value))
        }}
      />

      <div className="flex flex-wrap gap-4 w-full max-w-122 justify-center">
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

      <div className="flex flex-row gap-4 justify-center">
        <Button variant="ghost" onClick={handleBack}>
          Voltar
        </Button>
        <Button onClick={handleContinue}>Continuar</Button>
      </div>
    </div>
  )
}
