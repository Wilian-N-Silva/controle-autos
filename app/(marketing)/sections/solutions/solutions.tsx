import { Solution } from './solution.types'
import LPSolutionCard from './solutionCard'

const solutions: Solution[] = [
  {
    title: 'Transforme dados técnicos em desejo',
    description:
      'Preencher fichas técnicas é burocrático. Escrever textos que vendem é um desafio. Nossa IA resolve os dois: ela interpreta os dados do veículo e gera anúncios magnéticos em segundos, prontos para converter no Instagram e WhatsApp.',
  },
  {
    title: 'Do pátio para o mundo. Sem escalas.',
    description:
      'Tempo é dinheiro no pátio. Criamos um fluxo de trabalho onde a complexidade técnica é resolvida pelo código, não por você. Publique sua vitrine digital premium e organize seu estoque em minutos, com zero curva de aprendizado.',
  },
  {
    title: 'Feito para o que você vende. Seja o que for.',
    description:
      'O Controle.autos entende as particularidades do seu negócio. Se é caminhão, gerenciamos eixos e capacidade. Se é náutica, controlamos horas de motor e pés. Uma estrutura flexível que se molda ao seu nicho, não o contrário.',
  },
]

export default function SolutionSection() {
  return (
    <section id="solucoes" className="flex justify-center">
      <div className="flex flex-col w-full max-w-304 gap-6 items-center py-16">
        {solutions.map((solution, index) => (
          <LPSolutionCard key={`solution-${index}`} data={solution} />
        ))}
      </div>
    </section>
  )
}
