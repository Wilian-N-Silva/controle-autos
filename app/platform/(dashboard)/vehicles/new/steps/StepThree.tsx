import Button from '@/app/components/button'

type StepProp = {
  onNext: () => void
  onBack: () => void
}

export default function StepThree({ onNext, onBack }: StepProp) {
  function handleContinue() {
    onNext()
  }

  function handleBack() {
    onBack()
  }
  return (
    <div className="h-full max-h-screen">
      <h1>Step Three</h1>
      <div className="flex flex-rol">
        <Button variant={'secondary'} onClick={handleBack}>
          Voltar
        </Button>
        <Button variant={'primary'} onClick={handleContinue}>
          Próximo
        </Button>
      </div>
    </div>
  )
}
