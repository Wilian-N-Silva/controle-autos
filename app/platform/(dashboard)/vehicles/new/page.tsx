'use client'

import { plateResponseToVehicle } from '@/lib/transform/plate-to-vehicle'
import { Vehicle } from '@/types'
import { PlateApiResponse } from '@/types/plate-api'
import { useState } from 'react'

import { z } from 'zod'
import LicensePlate from './licensePlate'
import VehicleConfirmationCard from './vehicleConfirmationCard'
import VehicleConfirmationCardLoading from './vehicleConfirmationCardLoading'
import Button from '@/app/components/button'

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

export default function NewVehicleHome() {
  const [plate, setPlate] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [vehicle, setVehicle] = useState<Partial<Vehicle> | null>(null)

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
      console.log(res)

      const raw: PlateApiResponse = await res.json()
      const vehicle = plateResponseToVehicle(raw)

      setVehicle(vehicle)
      console.log('Dados prontos para uso:', vehicle)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro na busca')
    } finally {
        setLoading(false)
    }
  }

  return (
    <div className="flex flex-col w-full h-full items-center justify-center gap-8">
      {!vehicle && (
        <div className="flex flex-col w-full max-w-5xl items-center justify-center gap-4">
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

      {plate.length < 7 ||
        (loading ? (
          <VehicleConfirmationCardLoading />
        ) : (
          vehicle && (
            <div className="flex flex-col gap-4">
              <VehicleConfirmationCard data={vehicle} />
              <div className="flex flex-row gap-4 justify-center">
                <Button
                  variant="ghost"
                  onClick={() => {
                    setVehicle(null)
                  }}
                >
                  Voltar
                </Button>
                <Button>Continuar</Button>
              </div>
            </div>
          )
        ))}
    </div>
  )
}
