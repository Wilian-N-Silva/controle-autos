'use client'

import { login } from './actions'

export default function LoginPage() {
  return (
    <div className="h-full flex flex-col justify-center items-center">
      <h1>Login Page</h1>
      <form
        style={{
          display: 'flex',
          flexDirection: 'column',
          maxWidth: '320px',
          gap: '16px',
        }}
      >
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
