'use client'

import { useState } from 'react'
import type { VehicleInsert } from '@/types'
import StepPlate from './steps/StepPlate'
import StepPricing from './steps/StepPricing'
import StepOptions from './steps/StepOptions'
import StepPhotos from './steps/StepPhotos'
import StepReview from './steps/StepReview'

const STEP_LABELS = [
  'Identificação',
  'Detalhes',
  'Opcionais',
  'Fotos',
  'Revisão',
]

type VehicleWizardProps = {
  mode: 'create' | 'edit'
  initialData?: Partial<VehicleInsert> | null
  vehicleId?: string
}

export default function VehicleWizard({
  mode,
  initialData: externalData,
  vehicleId,
}: VehicleWizardProps) {
  const [step, setStep] = useState(0)
  const [vehicleData, setVehicleData] = useState<Partial<VehicleInsert>>(
    externalData ?? {},
  )

  const next = () => setStep((s) => Math.min(STEP_LABELS.length - 1, s + 1))
  const back = () => setStep((s) => Math.max(0, s - 1))
  const goToStep = (n: number) => setStep(n)

  const updateVehicle = (
    fields: Partial<VehicleInsert>,
    _missing?: string[],
  ) => {
    setVehicleData((prev) => ({ ...prev, ...fields }))
  }

  return (
    <div className="flex flex-col h-full">
      {/* Progress indicator */}
      <div className="flex items-center gap-2 mb-8 justify-center">
        {STEP_LABELS.map((label, i) => (
          <div key={label} className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (i < step) goToStep(i)
              }}
              disabled={i > step}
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
              <span className="hidden sm:inline">{label}</span>
            </button>
            {i < STEP_LABELS.length - 1 && (
              <div
                className={`w-6 h-px ${i < step ? 'bg-white/30' : 'bg-white/10'}`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step content */}
      <div className="flex-1">
        {step === 0 && (
          <StepPlate
            onNext={next}
            onUpdate={updateVehicle}
            initialData={vehicleData}
          />
        )}
        {step === 1 && (
          <StepPricing
            onNext={next}
            onBack={back}
            onUpdate={updateVehicle}
            initialData={vehicleData}
          />
        )}
        {step === 2 && (
          <StepOptions
            onNext={next}
            onBack={back}
            onUpdate={updateVehicle}
            initialData={vehicleData}
            allData={vehicleData}
          />
        )}
        {step === 3 && (
          <StepPhotos
            onNext={next}
            onBack={back}
            onUpdate={updateVehicle}
            initialData={vehicleData}
          />
        )}
        {step === 4 && (
          <StepReview
            onBack={back}
            goToStep={goToStep}
            initialData={vehicleData}
            mode={mode}
            vehicleId={vehicleId}
          />
        )}
      </div>
    </div>
  )
}
