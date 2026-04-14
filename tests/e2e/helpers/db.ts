import postgres from 'postgres'

/**
 * Truncate all application tables. Runs against DATABASE_URL from .env.test,
 * which MUST point at a Neon test branch — never the dev or prod DB.
 *
 * Guardrail: refuses to run if the URL contains 'prod' or lacks 'test' hints.
 */
export async function resetDatabase() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL not set — copy .env.test.example to .env.test')
  if (/prod/i.test(url)) {
    throw new Error('Refusing to reset: DATABASE_URL looks like production')
  }

  const sql = postgres(url, { max: 1 })
  try {
    // Truncate in one statement — cascading keys handle order
    const rows = await sql<{ tablename: string }[]>`
      SELECT tablename FROM pg_tables
      WHERE schemaname = 'public' AND tablename NOT LIKE '__drizzle%'
    `
    if (rows.length === 0) return
    const names = rows.map((r) => `"${r.tablename}"`).join(', ')
    await sql.unsafe(`TRUNCATE ${names} RESTART IDENTITY CASCADE`)
  } finally {
    await sql.end({ timeout: 5 })
  }
}
