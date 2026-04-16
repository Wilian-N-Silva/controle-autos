'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  getOnboardingState,
  saveOnboardingStep,
  saveOptionalStep,
  skipToStep,
  completeOnboarding,
  type OnboardingData,
} from '@/app/platform/(auth)/onboarding/actions'
import StepProfile from '@/app/platform/(auth)/onboarding/steps/step-profile'
import StepStore from '@/app/platform/(auth)/onboarding/steps/step-store'
import StepCommunication from '@/app/platform/(auth)/onboarding/steps/step-communication'
import StepBranding from '@/app/platform/(auth)/onboarding/steps/step-branding'
import StepContext from '@/app/platform/(auth)/onboarding/steps/step-context'
import StepActivation from '@/app/platform/(auth)/onboarding/steps/step-activation'
import { emitClientFunnelEvent } from '@/lib/analytics/client-events'

const TOTAL_STEPS = 6

export default function OnboardingModal() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [data, setData] = useState<OnboardingData>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const state = await getOnboardingState()
      setCurrentStep(state.currentStep)
      setData(state.data)
      setLoading(false)
    }
    load()
  }, [])

  async function handleMandatoryStep(step: number, stepData: Partial<OnboardingData>) {
    const result = await saveOnboardingStep(step, stepData)
    if (result.success) {
      setData((prev) => ({ ...prev, ...stepData }))
      setCurrentStep(step + 1)
    }
    return result
  }

  async function handleOptionalStep(step: number, stepData: Partial<OnboardingData>) {
    const result = await saveOptionalStep(step, stepData)
    if (result.success) {
      setData((prev) => ({ ...prev, ...stepData }))
      setCurrentStep(step + 1)
    }
    return result
  }

  async function handleSkip(step: number) {
    await skipToStep(step + 1)
    setCurrentStep(step + 1)
  }

  async function handleComplete() {
    emitClientFunnelEvent({ event: 'onboarding_completed' })
    await completeOnboarding('/vehicles')
    router.refresh()
  }

  async function handleRegisterVehicle() {
    emitClientFunnelEvent({ event: 'onboarding_completed' })
    await completeOnboarding('/vehicles/new')
    router.refresh()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-blue-950/70 backdrop-blur-sm" />

      <div className="relative z-10 w-full max-w-lg bg-nocturne-900 border border-white/10 rounded-2xl p-8 shadow-2xl">
        {loading ? (
          <div className="py-12 flex items-center justify-center">
            <div className="animate-pulse text-white/40 text-sm">Carregando...</div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-8">
              <p className="text-sm text-white/50">
                Passo {currentStep} de {TOTAL_STEPS}
              </p>
              <div className="flex gap-1.5">
                {Array.from({ length: TOTAL_STEPS }, (_, i) => i + 1).map((step) => (
                  <div
                    key={step}
                    className={`w-8 h-1 rounded-full transition-colors ${
                      step <= currentStep ? 'bg-blue-500' : 'bg-white/10'
                    }`}
                  />
                ))}
              </div>
            </div>

            {currentStep === 1 && (
              <StepProfile data={data} onNext={(d) => handleMandatoryStep(1, d)} />
            )}
            {currentStep === 2 && (
              <StepStore data={data} onNext={(d) => handleMandatoryStep(2, d)} />
            )}
            {currentStep === 3 && (
              <StepCommunication data={data} onNext={(d) => handleMandatoryStep(3, d)} />
            )}
            {currentStep === 4 && (
              <StepBranding
                data={data}
                onNext={(d) => handleOptionalStep(4, d)}
                onSkip={() => handleSkip(4)}
              />
            )}
            {currentStep === 5 && (
              <StepContext
                data={data}
                onNext={(d) => handleOptionalStep(5, d)}
                onSkip={() => handleSkip(5)}
              />
            )}
            {currentStep >= 6 && (
              <StepActivation
                onRegisterVehicle={handleRegisterVehicle}
                onSkip={handleComplete}
              />
            )}
          </>
        )}
      </div>
    </div>
  )
}
