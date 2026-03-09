import { useState } from 'react'
import { plateResponseToVehicle } from '@/lib/transform/plate-to-vehicle'
import { PlateApiResponse } from '@/types/plate-api'
import { z } from 'zod'
import LicensePlate from '../licensePlate'
import VehicleConfirmationCard from '../vehicleConfirmationCard'
import Button from '@/app/components/button'
import { Vehicle } from '@/types'

const plateSchema = z
  .string()
  .min(1, 'Digite a placa')
  .transform((val) => val.toUpperCase().replace(/[^A-Z0-9]/g, ''))
  .pipe(
    z
      .string()
      .regex(
        /^[A-Z]{3}[0-9]{4}$|^[A-Z]{3}[0-9][A-Z][0-9]{2}$/,
        'Placa inválida',
      ),
  )

type StepPlateProps = {
  onUpdate: (fields: Partial<Vehicle>) => void
  onNext: () => void
  initialData?: Partial<Vehicle> | null
}

export default function StepPlate({
  onUpdate,
  onNext,
  initialData,
}: StepPlateProps) {
  const [plate, setPlate] = useState<string>('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [vehicleData, setVehicleData] = useState<Partial<Vehicle> | null>(
    initialData ?? null, // ← inicializa com o que já veio do pai
  )

  const searched = loading || vehicleData !== null

  async function handleSearch() {
    const result = plateSchema.safeParse(plate)

    if (!result.success) {
      setError(result.error.issues[0].message)
      return
    }

    setError(null)
    setLoading(true)

    try {
      const res = await fetch(`/api/vehicles/lookup?plate=${result.data}`)
      if (!res.ok) throw new Error('Veículo não encontrado')

      const raw: PlateApiResponse = await res.json()
      const v = plateResponseToVehicle(raw)
      setVehicleData(v)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro na busca')
    } finally {
      setLoading(false)
    }
  }

  function handleContinue() {
    if (!vehicleData) return
    onUpdate(vehicleData)
    onNext()
  }

  return (
    <div className="flex flex-col w-full h-full items-center justify-center gap-8">
      {!searched && (
        <div className="anim flex flex-col w-full max-w-5xl items-center justify-center gap-4">
          <h1>Digite a placa do veículo</h1>
          <LicensePlate value={plate} onChange={setPlate} />

          <Button
            onClick={handleSearch}
            loading={loading}
            disabled={loading || plate.length < 7}
          >
            {loading ? 'Buscando...' : 'Buscar'}
          </Button>
        </div>
      )}

      {searched && (
        <div className="flex flex-col gap-4">
          <VehicleConfirmationCard data={vehicleData} loading={loading} />
          {!loading && (
            <div className="flex flex-row gap-4 justify-center">
              <Button
                variant="danger"
                onClick={() => {
                  setVehicleData(null)
                }}
              >
                Corrigir
              </Button>
              <Button onClick={handleContinue}>Continuar</Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
