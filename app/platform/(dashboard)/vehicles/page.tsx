'use client'
import Link from 'next/link'

export default function VehiclesHome() {
  return (
    <div>
      <Link href={'vehicles/new'}>Novo</Link>
    </div>
  )
}
