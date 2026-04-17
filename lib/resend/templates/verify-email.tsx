import { EmailButton, EmailLayout, Paragraph } from './components'

interface VerifyEmailTemplateProps {
  verificationUrl: string
}

export const VerifyEmailTemplate = ({
  verificationUrl,
}: VerifyEmailTemplateProps) => {
  return (
    <EmailLayout
      preview="Confirme seu e-mail no controle.autos"
      eyebrow="Seguranca"
      title="Verifique seu e-mail"
      footer="Se voce nao criou uma conta no controle.autos, pode ignorar este e-mail."
    >
      <Paragraph>
        Clique no botao abaixo para confirmar seu e-mail e proteger o acesso ao painel.
      </Paragraph>

      <EmailButton href={verificationUrl}>Verificar e-mail</EmailButton>
    </EmailLayout>
  )
}

export default VerifyEmailTemplate
