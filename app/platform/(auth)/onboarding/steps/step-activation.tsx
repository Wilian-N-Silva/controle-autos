'use client'

import Button from '@/app/components/button'
import { CarIcon, SparklesIcon, SearchIcon } from 'lucide-react'

export default function StepActivation({
  onRegisterVehicle,
  onSkip,
}: {
  onRegisterVehicle: () => void
  onSkip: () => void
}) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold">Pronto para começar!</h2>
        <p className="text-sm text-white/50 mt-1">
          Cadastre seu primeiro veículo e veja a mágica acontecer.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3 bg-white/5 rounded-lg p-3">
          <SparklesIcon className="w-5 h-5 text-yellow-400 shrink-0" />
          <div className="text-sm">
            <span className="text-white/80 font-medium">1 crédito de IA</span>
            <span className="text-white/40"> — gere uma descrição profissional</span>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-white/5 rounded-lg p-3">
          <SearchIcon className="w-5 h-5 text-blue-400 shrink-0" />
          <div className="text-sm">
            <span className="text-white/80 font-medium">3 buscas por placa</span>
            <span className="text-white/40"> — preencha dados automaticamente</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center gap-3 mt-2">
        <Button onClick={onRegisterVehicle} className="w-full">
          <CarIcon className="w-4 h-4 mr-2" />
          Cadastrar primeiro veículo
        </Button>
        <button
          onClick={onSkip}
          className="text-sm text-white/40 hover:text-white/60 transition-colors"
        >
          Fazer depois
        </button>
      </div>
    </div>
  )
}
