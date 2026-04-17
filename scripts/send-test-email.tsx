import { resend } from '../lib/resend/client'
import { env } from '../lib/env'
import { selectEmailFixtures } from './email-template-fixtures'

function usage(): never {
  throw new Error(
    'Usage: npm run email:send:test -- <template> <recipient@email.com>\n' +
      'Example: npm run email:send:test -- welcome wilian@controle.autos',
  )
}

async function main() {
  const [templateName, recipient] = process.argv.slice(2)
  if (!templateName || !recipient) usage()

  const [fixture] = selectEmailFixtures([templateName])
  if (!fixture) usage()

  const { error } = await resend.emails.send({
    from: env.RESEND_FROM_EMAIL,
    to: recipient,
    replyTo: env.SUPPORT_EMAIL,
    subject: `[Teste] ${fixture.subject}`,
    react: fixture.component,
  })

  if (error) {
    throw new Error(error.message)
  }

  console.log(`Sent ${fixture.name} test email to ${recipient}`)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
