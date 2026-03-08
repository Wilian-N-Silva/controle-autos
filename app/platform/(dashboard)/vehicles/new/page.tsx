'use client'

import { useState } from 'react'

import StepOne from './steps/StepOne'
import StepTwo from './steps/StepTwo'
import StepThree from './steps/StepThree'
import StepPlate from './steps/StepPlate'
import { Vehicle } from '@/types'

export default function NewVehicleHome() {
  const [step, setStep] = useState(0)

  const [vehicleData, setVehicleData] = useState<Partial<Vehicle> | null>(null)
  const next = () => {
    setStep((s) => s + 1)
    console.log(vehicleData);
    
  }

  const updateVehicle = (fields: Partial<Vehicle>) => {
    setVehicleData((prev) => ({ ...prev, ...fields }))
  }
  const back = () => setStep((s) => Math.max(0, s - 1))

  return (
    <>
      {step === 0 && <StepPlate onUpdate={updateVehicle} onNext={next} initialData={vehicleData} />}
      {step === 1 && <StepTwo onNext={next} onBack={back} />}
      {step === 2 && <StepThree onNext={next} onBack={back} />}
    </>
  )
}
