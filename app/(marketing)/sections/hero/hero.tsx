import Button from '@/app/components/button'
import Image from 'next/image'

export default function HeroSection() {
  return (
    <section className="flex justify-center pt-46 pb-32 overflow-hidden">
      <div className="flex flex-col w-full max-w-304 gap-6 items-center">
        <div className="max-w-200 text-center flex flex-col gap-4">
          <h1 className="text-[3.5rem] leading-[1.2] font-bold text-white">
            Vender veículos já é difícil. Anunciar não precisa ser.
          </h1>

          <div className="flex flex-col gap-1">
            <h2 className="text-white/90">
              Crie uma vitrine digital profissional em minutos, não em meses.
            </h2>
            <p className="text-white/75">
              Legendas profissionais geradas por IA, interface intuitiva e
              tecnologia de ponta para quem não tem tempo a perder.
            </p>
          </div>
        </div>

        <div className="flex gap-4 flex-row">
          <Button
            variant="primary"
            className="bg-white text-nocturne-900 hover:bg-white/90"
          >
            Começar agora
          </Button>
          <Button
            variant="outline"
            href={'#planos'}
            className="border-white/50 text-white hover:bg-white/10 hover:text-white"
          >
            Consultar planos
          </Button>
        </div>
      </div>
      <div className="absolute bottom-0 w-full -z-1">
        <Image
          className="w-full"
          src="hero_bg_details.svg"
          alt=""
          width={2048}
          height={2048}
        />
      </div>
    </section>
  )
}
