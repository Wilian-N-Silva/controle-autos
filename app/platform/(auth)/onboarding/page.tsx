'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  getOnboardingState,
  saveOnboardingStep,
  saveOptionalStep,
  skipToStep,
  completeOnboarding,
  resetOnboardingForNewStore,
  type OnboardingData,
} from './actions'
import StepProfile from './steps/step-profile'
import StepStore from './steps/step-store'
import StepCommunication from './steps/step-communication'
import StepBranding from './steps/step-branding'
import StepContext from './steps/step-context'
import StepActivation from './steps/step-activation'
import { emitClientFunnelEvent } from '@/lib/analytics/client-events'

const TOTAL_STEPS = 6

function OnboardingContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const isNewStore = searchParams.get('new') === '1'
  const [currentStep, setCurrentStep] = useState(1)
  const [data, setData] = useState<OnboardingData>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      if (isNewStore) {
        await resetOnboardingForNewStore()
      }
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
  }

  async function handleRegisterVehicle() {
    emitClientFunnelEvent({ event: 'onboarding_completed' })
    await completeOnboarding('/vehicles/new')
  }

  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-nocturne-950">
        <div className="animate-pulse text-white/40 text-sm">Carregando...</div>
      </div>
    )
  }

  return (
    <div className="min-h-dvh flex items-center justify-center bg-nocturne-950 p-4">
      <div className="fixed inset-0 bg-nocturne-950/80 backdrop-blur-sm" />

      <div className="relative z-10 w-full max-w-lg bg-nocturne-900 border border-white/10 rounded-2xl p-8">
        {isNewStore && (
          <div className="flex justify-end mb-4">
            <button
              onClick={() => router.push('/profile')}
              className="text-sm text-white/40 hover:text-white/70 transition-colors"
            >
              Cancelar
            </button>
          </div>
        )}
        <div className="flex items-center justify-between mb-8">
          <p className="text-sm text-white/50">
            Passo {currentStep} de {TOTAL_STEPS}
          </p>
          <div className="flex gap-1.5">
            {Array.from({ length: TOTAL_STEPS }, (_, i) => i + 1).map(
              (step) => (
                <div
                  key={step}
                  className={`w-8 h-1 rounded-full transition-colors ${
                    step <= currentStep ? 'bg-blue-500' : 'bg-white/10'
                  }`}
                />
              ),
            )}
          </div>
        </div>

        {currentStep === 1 && (
          <StepProfile
            data={data}
            onNext={(stepData) => handleMandatoryStep(1, stepData)}
          />
        )}

        {currentStep === 2 && (
          <StepStore
            data={data}
            onNext={(stepData) => handleMandatoryStep(2, stepData)}
          />
        )}

        {currentStep === 3 && (
          <StepCommunication
            data={data}
            onNext={(stepData) => handleMandatoryStep(3, stepData)}
          />
        )}

        {currentStep === 4 && (
          <StepBranding
            data={data}
            onNext={(stepData) => handleOptionalStep(4, stepData)}
            onSkip={() => handleSkip(4)}
          />
        )}

        {currentStep === 5 && (
          <StepContext
            data={data}
            onNext={(stepData) => handleOptionalStep(5, stepData)}
            onSkip={() => handleSkip(5)}
          />
        )}

        {currentStep >= 6 && (
          <StepActivation
            onRegisterVehicle={handleRegisterVehicle}
            onSkip={handleComplete}
          />
        )}
      </div>
    </div>
  )
}

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh flex items-center justify-center bg-nocturne-950">
          <div className="animate-pulse text-white/40 text-sm">Carregando...</div>
        </div>
      }
    >
      <OnboardingContent />
    </Suspense>
  )
}
