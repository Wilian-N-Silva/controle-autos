'use client'

import { useState } from 'react'

import StepPlate from './steps/StepPlate'
import type { VehicleInsert } from '@/types'
import StepPricing from './steps/StepPricing'

export default function NewVehicleHome() {
  const [step, setStep] = useState(0)

  const [vehicleData, setVehicleData] = useState<Partial<VehicleInsert> | null>(null)
  const [missingFields, setMissingFields] = useState<string[]>([])

  const next = () => {
    setStep((s) => s + 1)
  }

  const updateVehicle = (fields: Partial<VehicleInsert>, missing?: string[]) => {
    setVehicleData((prev) => ({ ...prev, ...fields }))
    if (missing) setMissingFields(missing)
  }
  const back = () => setStep((s) => Math.max(0, s - 1))

  return (
    <>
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
      {/* {step === 2 && <StepThree onNext={next} onBack={back} />} */}
    </>
  )
}
