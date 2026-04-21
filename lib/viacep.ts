export interface ViaCepResponse {
  cep: string
  logradouro: string
  complemento: string
  bairro: string
  localidade: string
  uf: string
  erro?: string
}

export async function fetchAddressByCep(
  cep: string,
): Promise<ViaCepResponse | null> {
  const cleaned = cep.replace(/\D/g, '')
  if (cleaned.length !== 8) return null

  const res = await fetch(`https://viacep.com.br/ws/${cleaned}/json/`)
  if (!res.ok) return null

  const data: ViaCepResponse = await res.json()
  if (data.erro) return null

  return data
}
