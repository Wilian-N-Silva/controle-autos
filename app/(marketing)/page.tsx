import Image from 'next/image'

export default function LandingPage() {
  return (
    <div className="w-screen h-screen bg-linear-to-t to-nocturne-800 from-nocturne-950">
      <div className="flex flex-col h-full justify-center items-center gap-8 ">
        <Image
          src={`/logo_controle-autos_neutral-50.svg`}
          alt="Logotipo da marca controle.autos na cor branca"
          width={192}
          height={0}
        />
        <h1 className="font-sans text-6xl">Em breve</h1>
      </div>
    </div>
  )
}
