// proxy.ts
import { NextRequest, NextResponse } from 'next/server'

export const config = {
  matcher: ['/((?!api/|_next/static|_next/image|favicon.ico).*)'],
}

export default async function proxy(req: NextRequest) {
  const url = req.nextUrl
  let hostname = req.headers.get('host')!

  // Ajuste para localhost
  if (hostname.includes('localhost')) {
    hostname = hostname.replace(
      '.localhost:3000',
      `.${process.env.NEXT_PUBLIC_ROOT_DOMAIN}`,
    )
  }

  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN
  const currentHost = hostname.replace(`.${rootDomain}`, '').replace('www.', '')

  const searchParams = req.nextUrl.searchParams.toString()
  const path = `${url.pathname}${searchParams.length > 0 ? `?${searchParams}` : ''}`

  // 1. É o APP (Sistema)? -> Reescreve para a pasta /painel
  if (currentHost === 'app') {
    // Atenção: O rewrite aponta para o nome da PASTA física
    return NextResponse.rewrite(new URL(`/platform${path}`, req.url))
  }

  // 2. É a Home Institucional? -> Reescreve para a pasta /home
  if (hostname === rootDomain || hostname === `www.${rootDomain}`) {
    return NextResponse.rewrite(new URL(`/marketing${path}`, req.url))
  }

  // 3. É uma Loja? -> Mantém a lógica do [domain]
  return NextResponse.rewrite(new URL(`/${currentHost}${path}`, req.url))
}
