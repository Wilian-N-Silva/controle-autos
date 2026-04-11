import Button from '@/app/components/button'
import { ToggleButton } from '@/app/components/Toggle'
import type { VehicleInsert } from '@/types'
import { useState, useTransition } from 'react'
import { generateDescriptionFromDraft, getCreditBalance } from '../../actions-ai'
import { refreshCreditBadge } from '@/lib/credits/client'
import { Sparkles, Loader2 } from 'lucide-react'

type StepOptionsProps = {
  onUpdate: (fields: Partial<VehicleInsert>) => void
  onNext: () => void
  onBack: () => void
  initialData?: Partial<VehicleInsert> | null
  allData?: Partial<VehicleInsert> | null
}

const OPTIONS_LIST = [
  'Computador de bordo',
  'Ar condicionado',
  'Ar quente',
  'Banco do motorista com ajuste de altura',
  'Banco em couro',
  'Travas elétricas',
  'Vidros elétricos',
  'Direção hidráulica',
  'Rodas de liga leve',
  'Teto solar',
  'Air bag',
  'Alarme',
  'Desembaçador traseiro',
  'Freio ABS',
  'Tração 4x4',
]

export default function StepOptions({
  onUpdate,
  onNext,
  onBack,
  initialData,
  allData,
}: StepOptionsProps) {
  const [options, setOptions] = useState<string[]>(
    (initialData?.options as string[]) ?? [],
  )
  const [description, setDescription] = useState(
    initialData?.aiDescription || '',
  )
  const [isPending, startTransition] = useTransition()
  const [aiError, setAiError] = useState<string | null>(null)

  function toggleOption(option: string) {
    setOptions((prev) =>
      prev.includes(option)
        ? prev.filter((o) => o !== option)
        : [...prev, option],
    )
  }

  function handleGenerateAi() {
    setAiError(null)
    startTransition(async () => {
      const balance = await getCreditBalance()
      if (balance.total < 1) {
        setAiError('Sem créditos disponíveis')
        return
      }

      const merged = {
        ...allData,
        ...initialData,
        options: options as unknown as VehicleInsert['options'],
      }

      const result = await generateDescriptionFromDraft(merged)
      if (result.success) {
        setDescription(result.description)
        refreshCreditBadge()
      } else {
        setAiError(result.error)
      }
    })
  }

  function handleContinue() {
    onUpdate({
      options: options as unknown as VehicleInsert['options'],
      aiDescription: description || undefined,
    })
    onNext()
  }

  return (
    <div className="flex flex-col gap-6 w-full max-w-2xl mx-auto">
      <h2 className="text-lg font-medium">Opcionais do veículo</h2>

      <div className="flex flex-wrap gap-3">
        {OPTIONS_LIST.map((option) => (
          <ToggleButton
            key={option}
            pressed={options.includes(option)}
            onPressedChange={() => toggleOption(option)}
            size="sm"
          >
            {option}
          </ToggleButton>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm text-white/60">Descrição do veículo</label>
        <textarea
          className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white min-h-32 resize-y"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Descreva o veículo para seus clientes..."
          rows={5}
        />
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleGenerateAi}
            disabled={isPending}
            className="self-start"
          >
            {isPending ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <Sparkles className="w-4 h-4 mr-2" />
            )}
            {isPending ? 'Gerando...' : 'Gerar descrição com IA'}
          </Button>
          <span className="text-xs text-white/40">Consome 1 crédito</span>
        </div>
        {aiError && (
          <p className="text-sm text-red-400">{aiError}</p>
        )}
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
