import Link from 'next/link'

export default function VehiclesHome() {
  return (
    <div>
      <h1>Veículos</h1>
      <Link href={'vehicles/new'}>Novo</Link>
    </div>
  )
}
