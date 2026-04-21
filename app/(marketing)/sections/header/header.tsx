import Button from '@/app/components/button'
import Image from 'next/image'

export default function LPHeader() {
  return (
    <header className="flex justify-center">
      <div className="flex flex-row justify-between  w-full max-w-304 pt-6">
        <a href="">
          <Image
            src="logo_controle-autos_neutral-50.svg"
            alt=""
            width={148}
            height={48}
          />
        </a>

        <div className="flex gap-4 flex-row">
          <Button
            variant="secondary"
            href={'app.localhost:3000'}
            external
            className="bg-white text-nocturne-900 hover:bg-white/90"
          >
            Entrar
          </Button>
          <Button
            variant="primary"
            className="bg-white text-nocturne-900 hover:bg-white/90"
          >
            Cadastre-se
          </Button>
        </div>
      </div>
    </header>
  )
}
