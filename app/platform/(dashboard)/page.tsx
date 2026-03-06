'use client'

import Link from 'next/link'
import { signOut } from './actions'

export default function DashboardHome() {
  async function handleLookup() {
    const plate = 'CHH6200'
    const response = await fetch(`/api/vehicles/lookup?plate=${plate}`)
    const data = await response.json()

    console.log(data)
  }
  return (
    <div>
      <h1>Dashboard Home</h1>
      <br />
      <Link href={'vehicles/'}>Veículos</Link>
      <button onClick={handleLookup}>Buscar</button>
      <form>
        <button formAction={signOut}>Logout</button>
      </form>
    </div>
  )
}
