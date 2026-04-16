import type { Vehicle } from '@/types'
import { vehicleDescriptionPromptV3 as prompt } from './vehicleDescription.v3'

export function buildDescriptionPrompt(
  vehicle: Vehicle,
  opts: { excludeAngles?: string[] } = {},
): {
  system: string
  user: string
  angle: string
  promptVersion: string
} {
  const currentYear = new Date().getFullYear()
  const excludeAngles = opts.excludeAngles ?? []

  // Resolve which highlights apply to this vehicle
  const highlights = resolveHighlights(vehicle, currentYear)

  // Build the AdDescription_Data object (matches the prompt JSON structure)
  const adData = {
    type: vehicle.type,
    body_type: vehicle.bodyType,
    brand: vehicle.brand,
    model: vehicle.model,
    version: vehicle.version,
    year_manufacture: vehicle.yearManufacture,
    year_model: vehicle.yearModel,
    fuel_type: vehicle.fuelType,
    transmission_type: vehicle.transmissionType,
    color: vehicle.color,
    armored: vehicle.armored,
    usage_unit_type: vehicle.usageUnitType,
    usage_value: vehicle.usageValue,
    price: vehicle.price ? Number(vehicle.price) : 0,
    options: Array.isArray(vehicle.options) ? vehicle.options : [],
    details: Array.isArray(vehicle.details) ? vehicle.details : [],
  }

  const structureBlock = prompt.outputFormat.structure.join('\n')
  const rulesBlock = prompt.constraints.hardRules.join('\n')
  const bannedBlock = prompt.constraints.bannedWords.join(', ')

  // Pick a random editorial angle, excluding recently used ones
  const availableAngles = prompt.angles.filter(
    (a) => !excludeAngles.includes(a),
  )
  const anglePool =
    availableAngles.length > 0 ? availableAngles : prompt.angles
  const randomAngle = anglePool[Math.floor(Math.random() * anglePool.length)]!

  const userPrompt = `AdDescription_Data:
${JSON.stringify(adData, null, 2)}

Highlight_Priority (aplique apenas os verdadeiros):
${highlights.length > 0 ? highlights.join(', ') : 'Nenhum destaque especial identificado.'}

Estrutura do texto:
${structureBlock}

Tom: ${prompt.outputFormat.tone}
Pessoa: ${prompt.outputFormat.person}

Regras obrigatórias:
${rulesBlock}

Palavras proibidas: ${bannedBlock}

Formatação de preço: ${prompt.priceFormatting.instruction} (ex: ${prompt.priceFormatting.example.input} → ${prompt.priceFormatting.example.output})

Máximo ${prompt.outputFormat.maxCharacters} caracteres. Texto corrido, sem quebras de linha.

Ângulo desta descrição: ${randomAngle}`

  return {
    system: prompt.system,
    user: userPrompt,
    angle: randomAngle,
    promptVersion: 'v3',
  }
}

function resolveHighlights(vehicle: Vehicle, currentYear: number): string[] {
  const details = Array.isArray(vehicle.details)
    ? (vehicle.details as string[]).map((d) => d.toLowerCase())
    : []

  const highlights: string[] = []

  for (const rule of prompt.highlightPriority) {
    switch (rule.rank) {
      case 1:
        if (vehicle.armored) highlights.push(rule.label)
        break
      case 2:
        if (['hybrid', 'electric'].includes(vehicle.fuelType))
          highlights.push(rule.label)
        break
      case 3:
        if (vehicle.usageValue != null && vehicle.usageValue <= 30000)
          highlights.push(rule.label)
        break
      case 4:
        if (details.includes('único dono')) highlights.push(rule.label)
        break
      case 5:
        if (vehicle.yearManufacture >= currentYear - 2)
          highlights.push(rule.label)
        break
    }
  }

  return highlights
}
