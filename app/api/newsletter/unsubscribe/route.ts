import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { tenants } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { verifyUnsubscribeToken } from '@/lib/newsletter/unsubscribe-token'

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get('token')

  if (!token) {
    return new NextResponse(renderPage('Token inválido.', false), {
      status: 400,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    })
  }

  const result = verifyUnsubscribeToken(token)

  if (!result) {
    return new NextResponse(renderPage('Link de cancelamento inválido ou expirado.', false), {
      status: 400,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    })
  }

  await db
    .update(tenants)
    .set({ newsletterOptOut: true, updatedAt: new Date() })
    .where(eq(tenants.id, result.tenantId))

  return new NextResponse(
    renderPage('Você foi removido da nossa lista de e-mails com sucesso.', true),
    {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    },
  )
}

function renderPage(message: string, success: boolean): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${success ? 'Cancelamento confirmado' : 'Erro'} — Controle.autos</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; display: flex; justify-content: center; align-items: center; min-height: 100vh; margin: 0; background: #f6f9fc; color: #374151; }
    .card { background: #fff; border-radius: 12px; padding: 40px; max-width: 420px; text-align: center; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .icon { font-size: 48px; margin-bottom: 16px; }
    h1 { font-size: 18px; margin: 0 0 8px; color: #1a1a2e; }
    p { font-size: 14px; line-height: 1.5; margin: 0; }
  </style>
</head>
<body>
  <div class="card">
    <div class="icon">${success ? '✓' : '✗'}</div>
    <h1>${success ? 'Cancelamento confirmado' : 'Erro'}</h1>
    <p>${message}</p>
  </div>
</body>
</html>`
}
