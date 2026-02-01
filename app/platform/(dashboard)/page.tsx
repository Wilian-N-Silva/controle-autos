import { signOut } from './actions'

export default async function DashboardHome() {
  return (
    <div>
      <h1>Dashboard Home</h1>
      <br />
      <form>
        <button formAction={signOut}>Logout</button>
      </form>
    </div>
  )
}
