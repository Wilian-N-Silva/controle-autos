import { EmailButton, EmailCard, EmailLayout, Paragraph, SmallText } from './components'

type ResetPasswordEmailProps = {
  resetUrl: string
  expiresInMinutes: number
}

export default function ResetPasswordEmail({
  resetUrl,
  expiresInMinutes,
}: ResetPasswordEmailProps) {
  return (
    <EmailLayout
      preview="Redefina sua senha do controle.autos"
      eyebrow="Seguranca"
      title="Redefinir senha"
      footer="Se voce nao solicitou esta redefinicao, ignore este e-mail. Sua senha atual continua valida."
    >
      <Paragraph>
        Recebemos uma solicitacao para redefinir a senha da sua conta.
      </Paragraph>

      <EmailButton href={resetUrl}>Redefinir minha senha</EmailButton>

      <EmailCard>
        <SmallText>
          Este link expira em {expiresInMinutes} minutos.
        </SmallText>
        <SmallText>
          Se o botao nao funcionar, copie e cole este endereco no navegador:
          <br />
          {resetUrl}
        </SmallText>
      </EmailCard>
    </EmailLayout>
  )
}
