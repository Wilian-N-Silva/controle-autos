# Email Templates

Email templates live in `lib/resend/templates/`.

## Layout Foundation

Edit shared layout, typography, colors, cards, buttons, and footer copy in:

```txt
lib/resend/templates/components.tsx
```

Most templates use these primitives:

- `EmailLayout`
- `EmailButton`
- `EmailCard`
- `Field`
- `Paragraph`
- `SmallText`

Changing these components updates the visual baseline for transactional, billing, lead, and newsletter emails.

## Template Files

| Template | File | Sender |
| --- | --- | --- |
| Welcome | `lib/resend/templates/welcome.tsx` | `RESEND_FROM_EMAIL` |
| Email verification | `lib/resend/templates/verify-email.tsx` | `RESEND_FROM_EMAIL` |
| Password reset | `lib/resend/templates/reset-password.tsx` | `RESEND_FROM_EMAIL` |
| New lead notification | `lib/resend/templates/new-lead.tsx` | `RESEND_FROM_EMAIL` |
| Trial expiring | `lib/resend/templates/trial-expiring.tsx` | `RESEND_BILLING_FROM_EMAIL` |
| Payment confirmed | `lib/resend/templates/payment-confirmed.tsx` | `RESEND_BILLING_FROM_EMAIL` |
| Plan changed | `lib/resend/templates/plan-changed.tsx` | `RESEND_BILLING_FROM_EMAIL` |
| Newsletter | `lib/resend/templates/newsletter.tsx` | `RESEND_NEWSLETTER_FROM_EMAIL` |

## Local Preview

Render every template to static HTML:

```powershell
npm run email:preview
```

Render one or more templates:

```powershell
npm run email:preview -- welcome payment-confirmed
```

By default, files are written to the OS temp directory under:

```txt
controle-autos-email-previews
```

Set `EMAIL_PREVIEW_DIR` to choose another output folder:

```powershell
$env:EMAIL_PREVIEW_DIR="C:\Users\wilns\AppData\Local\Temp\controle-autos-email-previews"
npm run email:preview
```

## Test Send

Send one template through Resend to a real inbox:

```powershell
npm run email:send:test -- welcome wilian@controle.autos
```

This command loads `.env`, uses `RESEND_API_KEY`, sends from `RESEND_FROM_EMAIL`, and sets `Reply-To` to `SUPPORT_EMAIL`.

## Reply Routing

Avoid `no-reply` senders. The app routes replies to monitored inboxes:

- Product/support emails reply to `SUPPORT_EMAIL`.
- Billing emails reply to `BILLING_EMAIL`.
- Newsletter emails reply to `CONTACT_EMAIL`.
- Support form submissions use the sender's email as `replyTo`.

## Operational Senders

Recommended production values:

```env
RESEND_FROM_EMAIL="controle.autos <notificacoes@controle.autos>"
RESEND_BILLING_FROM_EMAIL="controle.autos Financeiro <financeiro@controle.autos>"
RESEND_NEWSLETTER_FROM_EMAIL="controle.autos <newsletter@controle.autos>"
SUPPORT_EMAIL=suporte@controle.autos
BILLING_EMAIL=financeiro@controle.autos
CONTACT_EMAIL=contato@controle.autos
PRIVACY_EMAIL=privacidade@controle.autos
SECURITY_EMAIL=security@controle.autos
```
