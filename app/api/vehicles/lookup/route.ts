import mockData from '@/lib/mock/api-placas.mock.json'

export async function GET(request: Request) {
  const plate = new URL(request.url).searchParams.get('plate')

  if (process.env.API_PLACAS_USE_MOCK === 'true') {
    return Response.json(mockData)
  }

  const token = process.env.PLATE_API_TOKEN
  const endpoint = process.env.API_PLACAS_ENDPOINT
  const data = await fetch(`${endpoint}/${token}/${plate}`)
  return Response.json(await data.json())
}
