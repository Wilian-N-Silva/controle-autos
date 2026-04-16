import type { Vehicle } from '@/types'

export const POST_PROMPT_VERSION = 'post.v1'

export const POST_ANGLES = [
  'Destaque do estoque',
  'Recém-chegado',
  'Oportunidade',
  'Direto ao ponto',
  'Para quem procura conforto e economia',
]

const PLATFORM_GUIDE: Record<string, string> = {
  instagram:
    'Instagram: até 200 palavras, use emojis com moderação, hashtags relevantes no final, tom vibrante e visual.',
  olx: 'OLX: até 150 palavras, direto ao ponto, sem emojis excessivos, foco nos dados técnicos e diferenciais.',
  whatsapp:
    'WhatsApp: até 100 palavras, tom pessoal e amigável, inclua o link e convite para conversa.',
}

export type BuildPostPromptInput = {
  vehicle: Vehicle
  platform: 'instagram' | 'olx' | 'whatsapp'
  shortLink: string
  excludeAngles?: string[]
  priorPostSnippets?: string[]
}

export type BuildPostPromptResult = {
  system: string
  user: string
  angle: string
  promptVersion: string
}

export function buildPostPrompt(input: BuildPostPromptInput): BuildPostPromptResult {
  const { vehicle, platform, shortLink, excludeAngles = [], priorPostSnippets = [] } = input

  const availableAngles = POST_ANGLES.filter((a) => !excludeAngles.includes(a))
  const pool = availableAngles.length > 0 ? availableAngles : POST_ANGLES
  const angle = pool[Math.floor(Math.random() * pool.length)]!

  const price = Number(vehicle.price).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
  const km = vehicle.usageValue?.toLocaleString('pt-BR') ?? '0'

  const system = `Você é um copywriter especializado em anúncios de veículos para revendas brasileiras.
Gere um texto de post para publicação em rede social.
Plataforma-alvo: ${PLATFORM_GUIDE[platform]}
Regras:
- Escreva em português brasileiro natural
- Destaque os pontos fortes do veículo
- Inclua o preço e quilometragem
- Inclua o link curto no final
- NÃO invente dados que não foram fornecidos
- NÃO use markdown, apenas texto puro`

  const priorBlock =
    priorPostSnippets.length > 0
      ? `\n\nOs últimos posts para este veículo foram: ${priorPostSnippets
          .map((s, i) => `(${i + 1}) "${s}"`)
          .join(' | ')}. Varie a abordagem e não repita a mesma estrutura.`
      : ''

  const user = `Veículo: ${vehicle.brand} ${vehicle.model} ${vehicle.version}
Ano: ${vehicle.yearManufacture}/${vehicle.yearModel}
Cor: ${vehicle.color}
Combustível: ${vehicle.fuelType}
Câmbio: ${vehicle.transmissionType}
KM: ${km}
Preço: ${price}
Blindado: ${vehicle.armored ? 'Sim' : 'Não'}
Opcionais: ${Array.isArray(vehicle.options) ? (vehicle.options as string[]).join(', ') || 'N/A' : 'N/A'}
Descrição existente: ${vehicle.aiDescription || 'N/A'}
Link: ${shortLink}

Ângulo deste post: ${angle}.${priorBlock}`

  return {
    system,
    user,
    angle,
    promptVersion: POST_PROMPT_VERSION,
  }
}
