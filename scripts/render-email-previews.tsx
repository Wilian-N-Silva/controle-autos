import { mkdir, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { render } from '@react-email/render'
import { selectEmailFixtures } from './email-template-fixtures'

async function main() {
  const names = process.argv.slice(2)
  const fixtures = selectEmailFixtures(names)
  const outputDir =
    process.env.EMAIL_PREVIEW_DIR ??
    path.join(os.tmpdir(), 'controle-autos-email-previews')

  await mkdir(outputDir, { recursive: true })

  for (const fixture of fixtures) {
    const html = await render(fixture.component, { pretty: true })
    const filePath = path.join(outputDir, `${fixture.name}.html`)
    await writeFile(filePath, html, 'utf8')
    console.log(`${fixture.name}: ${filePath}`)
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
