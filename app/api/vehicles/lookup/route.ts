import mockData from '@/lib/mock/api-placas.mock.json'

export async function GET(request: Request) {
  const plate = new URL(request.url).searchParams.get('plate')

  if (process.env.API_PLACAS_USE_MOCK === 'true') {
    return Response.json(mockData)
  }

  const token = process.env.API_PLACAS_KEY
  const endpoint = process.env.API_PLACAS_ENDPOINT
  console.log(`${endpoint}/${token}/${plate}`)
  const data = await fetch(`${endpoint}/${plate}/${token}`)
  console.log(data)

  return Response.json(await data.json())
}
