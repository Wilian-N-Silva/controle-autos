'use client'

import Link from 'next/link'
import { handleLookup, signOut } from './actions'

export default function DashboardHome() {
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
