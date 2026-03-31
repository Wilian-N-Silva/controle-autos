// types/plate-api.ts
// Shape of the apiplacas.com.br response.
// Many fields are optional — imported/newer vehicles often return partial data.

export type FipeDado = {
  ano_modelo: string
  codigo_fipe: string
  combustivel: string
  texto_marca: string
  texto_modelo: string
  texto_valor: string
  score: number
}

export type VehicleExtra = {
  ano_fabricacao?: string
  ano_modelo?: string
  caixa_cambio?: string
  chassi?: string
  cilindradas?: string
  combustivel?: string
  especie?: string
  grupo?: string
  modelo?: string
  municipio?: string
  nacionalidade?: string
  placa?: string
  placa_modelo_novo?: string
  quantidade_passageiro?: string
  restricao_1?: string
  restricao_2?: string
  restricao_3?: string
  restricao_4?: string
  segmento?: string
  situacao_chassi?: string
  situacao_veiculo?: string
  sub_segmento?: string
  tipo_carroceria?: string
  tipo_veiculo?: string
  uf?: string
}

export type PlateApiResponse = {
  // Top-level fields — uppercase keys may be absent on some vehicles (e.g. imports)
  MARCA?: string
  MODELO?: string
  SUBMODELO?: string
  VERSAO?: string

  ano: string | number
  anoModelo: string | number
  chassi?: string
  cor?: string
  data?: string
  extra: VehicleExtra | Record<string, never>
  fipe: { dados: FipeDado[] } | Record<string, never>
  listamodelo?: string[]
  logo?: string
  marca?: string
  marcaModelo?: string // camelCase on most vehicles
  marcamodelo?: string // lowercase on some imports (Mercedes)
  mensagemRetorno?: string
  modelo?: string
  municipio?: string
  origem?: string
  placa: string
  placa_alternativa?: string
  segmento?: string | null
  situacao?: string
  sub_segmento?: string | null
  uf?: string
}
