// lib/transformers/plate-to-vehicle.ts
import type { PlateApiResponse } from '@/types/plate-api'
import type { Vehicle } from '@/types/vehicles'

export function plateResponseToVehicle(
  data: PlateApiResponse,
): Partial<Vehicle> {
  // Pega o FIPE com maior score (melhor match)
  const bestFipe = data.fipe.dados.reduce((best, current) =>
    current.score > best.score ? current : best,
  )

  // Remove "R$ " e pontos, converte para número
  const fipePrice = Number(
    bestFipe.texto_valor.replace('R$ ', '').replace('.', '').replace(',', '.'),
  )

  return {
    brand: data.MARCA.toLowerCase(),
    model: data.MODELO.toLowerCase(),
    version: data.VERSAO ?? data.marcaModelo,
    year_manufacture: Number(data.ano),
    year_model: Number(data.anoModelo),
    color: data.cor.toLowerCase(),
    fipe_price_register: fipePrice,
    fuel_type: normalizeFuel(data.extra.combustivel),
    // Os campos abaixo o usuário preenche depois:
    // price, usage_value, options, details, etc.
  }
}

function normalizeFuel(raw: string): Vehicle['fuel_type'] {
  const map: Record<string, Vehicle['fuel_type']> = {
    gasolina: 'gasoline',
    álcool: 'ethanol',
    flex: 'flex',
    diesel: 'diesel',
    elétrico: 'electric',
    híbrido: 'hybrid',
  }
  return map[raw.toLowerCase()] ?? 'flex'
}
