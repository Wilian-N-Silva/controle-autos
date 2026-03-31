import { useState } from 'react'
import {
  plateResponseToVehicle,
  type PlateTransformResult,
} from '@/lib/transform/plate-to-vehicle'
import { PlateApiResponse } from '@/types/plate-api'
import { z } from 'zod'
import LicensePlate from '../licensePlate'
import VehicleConfirmationCard from '../vehicleConfirmationCard'
import Button from '@/app/components/button'
import type { VehicleInsert } from '@/types'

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
  onUpdate: (fields: Partial<VehicleInsert>, missingFields: string[]) => void
  onNext: () => void
  initialData?: Partial<VehicleInsert> | null
}

export default function StepPlate({
  onUpdate,
  onNext,
  initialData,
}: StepPlateProps) {
  const [plate, setPlate] = useState<string>('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [transformResult, setTransformResult] =
    useState<PlateTransformResult | null>(
      initialData ? { vehicle: initialData, missingFields: [] } : null,
    )

  const searched = loading || transformResult !== null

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
      const transformed = plateResponseToVehicle(raw)
      setTransformResult(transformed)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro na busca')
    } finally {
      setLoading(false)
    }
  }

  function handleContinue() {
    if (!transformResult) return
    onUpdate(transformResult.vehicle, transformResult.missingFields)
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
          <VehicleConfirmationCard
            data={transformResult?.vehicle ?? null}
            loading={loading}
          />
          {!loading && transformResult && (
            <>
              {transformResult.missingFields.length > 0 && (
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 text-sm text-yellow-200 max-w-120">
                  <p className="font-medium mb-1">
                    Alguns dados não foram encontrados pela placa:
                  </p>
                  <p className="text-yellow-300/70">
                    Você preencherá esses campos nas próximas etapas.
                  </p>
                </div>
              )}
              <div className="flex flex-row gap-4 justify-center">
                <Button
                  variant="danger"
                  onClick={() => {
                    setTransformResult(null)
                  }}
                >
                  Corrigir
                </Button>
                <Button onClick={handleContinue}>Continuar</Button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
