// types/plate-api.ts

type FipeDado = {
  ano_modelo: string
  codigo_fipe: string
  combustivel: string
  texto_marca: string
  texto_modelo: string
  texto_valor: string
  score: number
}

type VehicleExtra = {
  ano_fabricacao: string
  ano_modelo: string
  chassi: string
  cilindradas: string
  combustivel: string
  especie: string
  modelo: string
  municipio: string
  placa: string
  placa_modelo_novo: string
  restricao_1: string
  restricao_2: string
  restricao_3: string
  restricao_4: string
  segmento: string
  situacao_veiculo: string
  uf: string
}

export type PlateApiResponse = {
  MARCA: string
  MODELO: string
  VERSAO: string
  ano: string
  anoModelo: string
  chassi: string
  cor: string
  extra: VehicleExtra
  fipe: { dados: FipeDado[] }
  logo: string
  marca: string
  marcaModelo: string
  mensagemRetorno: string
  municipio: string
  placa: string
  placa_alternativa: string
  segmento: string
  situacao: string
  uf: string
}
