import { randomBytes } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const args = process.argv.slice(2)

const force = args.includes('--force') || args.includes('-f')
const printOnly = args.includes('--print')
const help = args.includes('--help') || args.includes('-h')
const outArg = args.find((a) => a.startsWith('--out='))
const output = outArg ? outArg.slice('--out='.length) : '.env'

const HEX_SECRET_BYTES = {
  BETTER_AUTH_SECRET: 48,
  INTERNAL_DOMAIN_RESOLVE_TOKEN: 32,
  NEWSLETTER_UNSUBSCRIBE_SECRET: 32,
  CRON_SECRET: 32,
  ASAAS_WEBHOOK_TOKEN: 32,
}

const EXTERNAL_CREDENTIALS = [
  ['Database', ['DATABASE_URL']],
  [
    'Cloudflare R2',
    [
      'R2_ACCOUNT_ID',
      'R2_ACCESS_KEY_ID',
      'R2_SECRET_ACCESS_KEY',
      'R2_BUCKET_NAME',
      'R2_PUBLIC_URL',
    ],
  ],
  ['Resend', ['RESEND_API_KEY']],
  ['Asaas (escape $ as \\$ in .env)', ['ASAAS_API_KEY']],
  ['OpenAI', ['OPENAI_API_KEY']],
  [
    'apiplacas (skip if API_PLACAS_USE_MOCK=true)',
    ['API_PLACAS_ENDPOINT', 'API_PLACAS_KEY'],
  ],
  ['Vercel Domains API', ['VERCEL_API_TOKEN', 'VERCEL_PROJECT_ID']],
  [
    'Marketing analytics (optional, tags only load when set)',
    [
      'NEXT_PUBLIC_GTM_ID',
      'NEXT_PUBLIC_GA4_MEASUREMENT_ID',
      'NEXT_PUBLIC_META_PIXEL_ID',
    ],
  ],
]

function printHelp() {
  console.log(`Usage: node scripts/env-init.mjs [options]

Generates fresh random values for every app-owned secret in .env.example
(Better Auth, cron, internal domain resolve, newsletter, Asaas webhook) and
writes them to .env. External credentials (DATABASE_URL, R2, Resend, Asaas
API key, OpenAI, Vercel) are left blank for you to paste in.

Options:
  --force, -f       Overwrite an existing output file
  --out=<path>      Write to <path> instead of .env (e.g. --out=.env.development)
  --print           Print generated secrets to stdout and do not write to disk
  --help, -h        Show this help

Examples:
  node scripts/env-init.mjs                 # bootstrap .env from .env.example
  node scripts/env-init.mjs --print         # show fresh secrets for Vercel prod
  node scripts/env-init.mjs --out=.env.test # seed a separate test env
`)
}

function generateHex(bytes) {
  return randomBytes(bytes).toString('hex')
}

function fillKey(content, key, value) {
  let matched = false
  const prefix = `${key}=`
  const lines = content.split('\n')
  const nextContent = lines
    .map((line) => {
      const hasCarriageReturn = line.endsWith('\r')
      const normalizedLine = hasCarriageReturn ? line.slice(0, -1) : line

      if (!normalizedLine.startsWith(prefix)) return line

      matched = true
      return `${key}=${value}${hasCarriageReturn ? '\r' : ''}`
    })
    .join('\n')

  return { content: nextContent, matched }
}

function main() {
  if (help) {
    printHelp()
    return
  }

  const examplePath = path.join(root, '.env.example')
  const outputPath = path.resolve(root, output)

  if (!existsSync(examplePath)) {
    console.error('Error: .env.example not found in the current directory.')
    process.exit(1)
  }

  if (existsSync(outputPath) && !force && !printOnly) {
    console.error(
      `Error: ${output} already exists. Re-run with --force to overwrite, or --print to only see generated values.`,
    )
    process.exit(1)
  }

  let content = readFileSync(examplePath, 'utf8')
  const generated = {}

  for (const [key, bytes] of Object.entries(HEX_SECRET_BYTES)) {
    const value = generateHex(bytes)
    const result = fillKey(content, key, value)
    if (!result.matched) {
      console.warn(`Warning: ${key} not found in .env.example, appending.`)
      content += `\n${key}=${value}\n`
    } else {
      content = result.content
    }
    generated[key] = value
  }

  if (printOnly) {
    console.log('# Generated secrets (not written to disk)')
    for (const [key, value] of Object.entries(generated)) {
      console.log(`${key}=${value}`)
    }
    return
  }

  writeFileSync(outputPath, content, 'utf8')

  console.log(
    `Wrote ${output} with ${Object.keys(generated).length} generated secrets.\n`,
  )
  console.log('Auto-generated:')
  for (const key of Object.keys(generated)) {
    console.log(`  - ${key}`)
  }
  console.log(
    '\nReminder: ASAAS_WEBHOOK_TOKEN must also be pasted into the Asaas',
  )
  console.log('webhook config — otherwise incoming webhook calls will 401.\n')
  console.log('Still required (paste external credentials before running):')
  for (const [label, keys] of EXTERNAL_CREDENTIALS) {
    console.log(`  ${label}:`)
    for (const key of keys) {
      console.log(`    - ${key}`)
    }
  }
  console.log('\nVerify with: npm run test:env')
}

main()
