import Button from '@/app/components/button'

type StepProp = {
  onNext: () => void
}

export default function StepOne({ onNext }: StepProp) {
  function handleContinue() {
    onNext()
  }
  return (
    <div className="h-full max-h-screen">
      <h1>Step One</h1>
      <div className="flex flex-rol">
        <Button variant={'primary'} onClick={handleContinue}>
          Próximo
        </Button>
      </div>
    </div>
  )
}
