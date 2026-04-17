import { EmailButton, EmailCard, EmailLayout, Paragraph } from './components'

type WelcomeEmailProps = {
  businessName: string
  dashboardUrl: string
  storefrontUrl: string
}

export default function WelcomeEmail({
  businessName,
  dashboardUrl,
  storefrontUrl,
}: WelcomeEmailProps) {
  return (
    <EmailLayout
      preview={`Bem-vindo ao controle.autos, ${businessName}`}
      eyebrow="Boas-vindas"
      title="Sua vitrine esta pronta"
      footer="Precisa de ajuda? Responda este e-mail. O suporte acompanha as respostas."
    >
      <Paragraph>
        Sua unidade <strong>{businessName}</strong> ja pode usar o controle.autos
        para organizar estoque, publicar a vitrine e receber leads.
      </Paragraph>

      <EmailCard>
        <Paragraph>
          Primeiros passos recomendados:
          <br />
          1. Cadastre ou revise seu primeiro veiculo.
          <br />
          2. Confira a vitrine publica.
          <br />
          3. Compartilhe o link com clientes e equipe.
        </Paragraph>
      </EmailCard>

      <EmailButton href={dashboardUrl}>Acessar o painel</EmailButton>
      <EmailButton href={storefrontUrl} variant="dark">
        Ver minha vitrine
      </EmailButton>
    </EmailLayout>
  )
}
