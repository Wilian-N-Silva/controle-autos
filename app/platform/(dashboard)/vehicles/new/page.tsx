'use client'

import { useState } from 'react'

import StepPlate from './steps/StepPlate'
import { Vehicle } from '@/types'
import StepPricing from './steps/StepPricing'

export default function NewVehicleHome() {
  const [step, setStep] = useState(0)

  const [vehicleData, setVehicleData] = useState<Partial<Vehicle> | null>(null)
  const next = () => {
    setStep((s) => s + 1)
    console.log(vehicleData)
  }

  const updateVehicle = (fields: Partial<Vehicle>) => {
    setVehicleData((prev) => ({ ...prev, ...fields }))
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
