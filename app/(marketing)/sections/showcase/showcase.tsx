import Image from 'next/image'
import Link from 'next/link'

export default function ShowcaseSection() {
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000'
  const protocol = rootDomain.includes('localhost') ? 'http' : 'https'
  const demoUrl = `${protocol}://demo.${rootDomain}`

  return (
    <section className="flex justify-center  bg-white text-nocturne-800">
      <div className="flex flex-col w-full max-w-304 gap-6 items-center py-16">
        <div className="max-w-200 text-center flex flex-col justify-center gap-4">
          <h1 className="text-[3.5rem] leading-[1.2] font-bold ">
            Simplicidade por fora. Inteligência por dentro.
          </h1>
          <h2>
            Cadastre veículos com dados da FIPE, gere legendas magnéticas com IA
            e publique sua vitrine em segundos. Sem curvas de aprendizado, sem
            perda de tempo.
          </h2>
          <div className="flex justify-center">
            <Link
              href={demoUrl}
              target="_blank"
              className="rounded-lg bg-nocturne-900 px-5 py-3 text-sm font-semibold text-white hover:bg-nocturne-800"
            >
              Ver vitrine demo
            </Link>
          </div>
        </div>
        <div className="rounded-4xl overflow-hidden">
          <Image
            src="https://placehold.co/1216x684.webp"
            width={1216}
            height={684}
            alt=""
          />
        </div>
      </div>
    </section>
  )
}
