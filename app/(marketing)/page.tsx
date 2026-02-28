import LPHeader from './components/header'
import LPHero from './components/hero'
import Image from 'next/image'

export default function LandingPage() {
  return (
    <>
      <LPHeader />
      <main>
        <LPHero />
        <section className="flex justify-center  bg-white text-nocturne-800">
          <div className="flex flex-col w-full max-w-304 gap-6 items-center py-16">
            <div className="max-w-200 text-center flex flex-col justify-center gap-4">
              <h1 className="text-[3.5rem] leading-[1.2] font-bold ">
                Simplicidade por fora. Inteligência por dentro.
              </h1>
              <h2>
                Cadastre veículos com dados da FIPE, gere legendas magnéticas
                com IA e publique sua vitrine em segundos. Sem curvas de
                aprendizado, sem perda de tempo.
              </h2>
            </div>
            <Image
              src="https://placehold.co/1216x684.webp"
              width={1216}
              height={1216}
              alt=""
            />
          </div>
        </section>
      </main>
    </>
  )
}
