import postgres from 'postgres'

function getSql() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL not set')
  return postgres(url, { max: 1 })
}

/**
 * Directly mark a user's email as verified — bypasses the verification email
 * round-trip so smoke tests can exercise post-signup flow.
 */
export async function verifyUserEmail(email: string) {
  const sql = getSql()
  try {
    const [row] = await sql<{ id: string }[]>`
      UPDATE "user" SET "email_verified" = true WHERE email = ${email} RETURNING id
    `
    if (!row) throw new Error(`user ${email} not found`)
    return row.id
  } finally {
    await sql.end({ timeout: 5 })
  }
}

export async function findUserByEmail(email: string) {
  const sql = getSql()
  try {
    const [row] = await sql<{ id: string; email_verified: boolean }[]>`
      SELECT id, email_verified FROM "user" WHERE email = ${email}
    `
    return row ?? null
  } finally {
    await sql.end({ timeout: 5 })
  }
}
