'use client'

import { login } from './actions'

export default function LoginPage() {
  // ensure host is available synchronously on client render to avoid race conditions
  const host =
    typeof window !== 'undefined' ? window.location.host : 'localhost:3000'

  return (
    <div>
      <h1>Login Page</h1>
      <form
        style={{
          display: 'flex',
          flexDirection: 'column',
          maxWidth: '320px',
          gap: '16px',
        }}
      >
        {/* hidden host so the server action can redirect back to the correct subdomain */}
        <input type="hidden" name="host" defaultValue={host} />

        <input
          type="email"
          name="email"
          style={{ backgroundColor: '#fff', color: '#181818' }}
          required
        />
        <input
          type="password"
          name="password"
          style={{ backgroundColor: '#fff', color: '#181818' }}
          required
        />
        <button formAction={login}>Log in</button>
      </form>
    </div>
  )
}
