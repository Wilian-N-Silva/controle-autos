import Button from '@/app/components/button'

export default function FoundersSection() {
  return (
    <section id="founders" className="flex justify-center">
      <div className="flex flex-row w-full max-w-304 gap-6 items-center py-16">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h2>Um convite exclusivo para os primeiros.</h2>
            <p>
              Estamos selecionando 5 lojistas para serem nossos Membros
              Fundadores. Mais do que clientes, vocês serão os parceiros que
              ajudarão a moldar o futuro da plataforma.
            </p>
          </div>
          <ul>
            <li>Até 70 veículos ativos</li>
            <li>Domínio próprio</li>
            <li>100 créditos de IA mensais</li>
            <li>CRM avançado + BI</li>
            <li>Suporte direto com a equipe</li>
          </ul>
        </div>
        <div className="w-full max-w-122 border border-neutral-50/50 bg-neutral-50/2 rounded-3xl p-6 flex flex-col text-center">
          <h2>Plano Fundador</h2>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col">
              <span>de R$ 347/mês por</span>
              <h3>
                R$&nbsp;
                <span className="font-black text-[4rem] leading-1.2">97</span>
                /mês
              </h3>
            </div>
            <ul className="flex flex-col gap-1">
              <li>Setup isento</li>
              <li>Preço travado por 24 meses</li>
            </ul>
          </div>
          <Button variant={'primary'}>Começar agora</Button>
        </div>
      </div>
    </section>
  )
}
