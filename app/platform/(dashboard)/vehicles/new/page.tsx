'use client'

import { plateResponseToVehicle } from '@/lib/transform/plate-to-vehicle'
import { Vehicle } from '@/types'
import { PlateApiResponse } from '@/types/plate-api'
import { useState } from 'react'

import { z } from 'zod'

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
    <div>
      <h1>Novo veículo</h1>
      <input
        type="text"
        value={plate}
        onChange={(e) => {
          setPlate(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))
          setError(null)
        }}
        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
        maxLength={7}
        placeholder="ABC1D23"
        className="border rounded px-3 py-2 w-full font-mono tracking-widest uppercase"
      />
      <button
        onClick={handleSearch}
        disabled={loading || plate.length < 7}
        className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-40"
      >
        {loading ? 'Buscando...' : 'Buscar'}
      </button>

      {vehicle && (
        <div>
          <p>{`${vehicle.brand?.toUpperCase()} - ${vehicle.model?.toUpperCase()}`}</p>
          <p>{`${vehicle.year_manufacture} / ${vehicle.year_model}`}</p>
        </div>
      )}
    </div>
  )
}
