import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'

const root = process.cwd()

const SOURCE_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.mjs', '.cjs'])
const IGNORED_DIRS = new Set([
  '.git',
  '.next',
  'node_modules',
  'test-results',
  'playwright-report',
])

const runtimeProvidedKeys = new Set(['CI', 'NODE_ENV'])
const implicitSdkKeys = new Set(['OPENAI_API_KEY'])
const envTemplates = [
  '.env.test.example',
  '.env',
  '.env.development',
  '.env.test',
  '.env.vercel.development',
]

async function read(relativePath) {
  return readFile(path.join(root, relativePath), 'utf8')
}

async function listSourceFiles(dir = root) {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = []

  for (const entry of entries) {
    if (IGNORED_DIRS.has(entry.name)) continue

    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...await listSourceFiles(fullPath))
      continue
    }

    if (entry.isFile() && SOURCE_EXTENSIONS.has(path.extname(entry.name))) {
      files.push(fullPath)
    }
  }

  return files
}

function parseAssignmentKeys(source) {
  const keys = new Set()
  for (const line of source.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=/)
    if (match) keys.add(match[1])
  }
  return keys
}

function parseDirectProcessEnvKeys(source) {
  const keys = new Set()

  for (const match of source.matchAll(/process\.env\.([A-Za-z_][A-Za-z0-9_]*)/g)) {
    keys.add(match[1])
  }

  for (const match of source.matchAll(/process\.env\[['"]([A-Za-z_][A-Za-z0-9_]*)['"]\]/g)) {
    keys.add(match[1])
  }

  return keys
}

function parseLibEnvSchemaKeys(source) {
  const keys = new Set()

  for (const match of source.matchAll(/^\s{2}([A-Z][A-Z0-9_]+):/gm)) {
    keys.add(match[1])
  }

  return keys
}

function difference(left, right) {
  return [...left].filter((key) => !right.has(key)).sort()
}

function formatList(keys) {
  return keys.length ? keys.map((key) => `  - ${key}`).join('\n') : '  none'
}

async function main() {
  const envExampleKeys = parseAssignmentKeys(await read('.env.example'))
  const expectedKeys = new Set(implicitSdkKeys)

  const sourceFiles = await listSourceFiles()
  for (const file of sourceFiles) {
    const source = await readFile(file, 'utf8')
    for (const key of parseDirectProcessEnvKeys(source)) {
      expectedKeys.add(key)
    }
  }

  const libEnvSource = await read('lib/env.ts')
  for (const key of parseLibEnvSchemaKeys(libEnvSource)) {
    expectedKeys.add(key)
  }

  const missingFromExample = difference(expectedKeys, new Set([...envExampleKeys, ...runtimeProvidedKeys]))
  assert.equal(
    missingFromExample.length,
    0,
    `.env.example is missing env keys:\n${formatList(missingFromExample)}`,
  )

  for (const template of envTemplates) {
    if (!existsSync(path.join(root, template))) continue

    const keys = parseAssignmentKeys(await read(template))
    const missing = difference(envExampleKeys, keys)
    assert.equal(
      missing.length,
      0,
      `${template} is missing keys from .env.example:\n${formatList(missing)}`,
    )
  }

  console.log('Env audit passed.')
  console.log(`Checked ${expectedKeys.size} referenced keys against .env.example.`)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
