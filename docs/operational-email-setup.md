# Operational Email Setup

Recommended operational email structure for `controle.autos`.

## Guiding Principle

Avoid `no-reply@controle.autos`.

`no-reply` feels cold, blocks customer replies, and can hurt engagement signals. Prefer monitored addresses, or at least use a real `Reply-To` address on automated emails.

## Core Inboxes

Create these first:

- `wilian@controle.autos` - founder/operator work email for sales, partnerships, vendors, and direct customer conversations.
- `contato@controle.autos` - public general contact for the website footer, legal pages, and marketing materials.
- `suporte@controle.autos` - customer support and reply destination for app notifications.

Useful additional inboxes or aliases:

- `financeiro@controle.autos` - billing, Asaas/payment issues, invoices, and subscription questions.
- `privacidade@controle.autos` - LGPD/privacy requests; list this in the privacy policy.
- `security@controle.autos` - security reports.
- `postmaster@controle.autos` - deliverability-standard address.
- `abuse@controle.autos` - abuse-standard address.

For launch, `financeiro@`, `privacidade@`, `security@`, `postmaster@`, and `abuse@` can be aliases forwarding to `wilian@` or `suporte@`.

## Resend Senders

Use Resend for application sending, not as the operational inbox provider.

Recommended verified senders:

- `controle.autos <notificacoes@controle.autos>` - transactional app emails: welcome, email verification, password reset, lead alerts, trial warnings.
- `controle.autos Financeiro <financeiro@controle.autos>` - payment confirmed, overdue, plan changed, subscription events.
- `controle.autos <newsletter@controle.autos>` or `controle.autos <novidades@controle.autos>` - marketing/newsletter emails only.

Recommended reply routing:

- Transactional emails: `Reply-To: suporte@controle.autos`
- Billing emails: `Reply-To: financeiro@controle.autos`
- Newsletter emails: `Reply-To: contato@controle.autos`

## Domain Strategy

For MVP launch, keep transactional senders on the root domain:

```txt
notificacoes@controle.autos
financeiro@controle.autos
newsletter@controle.autos
```

If marketing volume grows, move marketing to a subdomain to protect the root domain reputation:

```txt
newsletter@news.controle.autos
```

If transactional volume grows or deliverability needs tighter isolation, consider:

```txt
notificacoes@mail.controle.autos
```

Do not start with subdomains unless needed; root-domain transactional senders are simpler for MVP.

## Mailbox Provider

Use a real mailbox provider for inboxes and aliases, such as Google Workspace, Zoho, Fastmail, or Proton.

Initial setup can be:

```txt
wilian@controle.autos
suporte@controle.autos
contato@controle.autos
```

Aliases:

```txt
financeiro@ -> wilian@ or suporte@
privacidade@ -> wilian@
security@ -> wilian@
postmaster@ -> wilian@
abuse@ -> wilian@
```

## App Configuration

Recommended environment defaults:

```env
RESEND_FROM_EMAIL="controle.autos <notificacoes@controle.autos>"
RESEND_BILLING_FROM_EMAIL="controle.autos Financeiro <financeiro@controle.autos>"
RESEND_NEWSLETTER_FROM_EMAIL="controle.autos <newsletter@controle.autos>"
SUPPORT_EMAIL="suporte@controle.autos"
BILLING_EMAIL="financeiro@controle.autos"
CONTACT_EMAIL="contato@controle.autos"
PRIVACY_EMAIL="privacidade@controle.autos"
SECURITY_EMAIL="security@controle.autos"
```

Billing templates should send from:

```txt
controle.autos Financeiro <financeiro@controle.autos>
```

## Follow-Up Implementation

Add explicit `replyTo` support to the Resend sending layer so emails can come from `notificacoes@controle.autos`, while replies route to the correct monitored inbox:

- `suporte@controle.autos` for product/support notifications.
- `financeiro@controle.autos` for billing events.
- `contato@controle.autos` for newsletters.
