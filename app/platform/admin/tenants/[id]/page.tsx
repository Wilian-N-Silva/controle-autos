import { getTenantDetails } from '../actions'
import { notFound } from 'next/navigation'
import TenantActions from './tenant-actions'
import Link from 'next/link'
import { ArrowLeftIcon, ExternalLinkIcon } from 'lucide-react'
import { buildTenantHostname } from '@/lib/tenant/url-builder'
import { formatCnpjMask } from '@/lib/cnpj'

export default async function TenantDetailPage(props: {
  params: Promise<{ id: string }>
}) {
  const { id } = await props.params

  let data
  try {
    data = await getTenantDetails(id)
  } catch {
    notFound()
  }

  const { tenant, ownerEmail, ownerName, vehicleCount, leadCount, recentCredits } =
    data

  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000'
  const protocol = rootDomain.includes('localhost') ? 'http' : 'https'
  const storefrontUrl = `${protocol}://${buildTenantHostname(tenant.slug, rootDomain)}`

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/tenants"
          className="text-white/40 hover:text-white transition-colors"
        >
          <ArrowLeftIcon className="w-5 h-5" />
        </Link>
        <h1 className="text-xl font-semibold">{tenant.businessName}</h1>
        <a
          href={storefrontUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-400 hover:text-blue-300 flex items-center gap-1 text-sm"
        >
          <ExternalLinkIcon className="w-3.5 h-3.5" />
          {tenant.slug}
        </a>
      </div>

      {/* Info section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <InfoCard title="Cadastro">
          <InfoRow label="Nome fantasia" value={tenant.businessName} />
          <InfoRow label="CNPJ" value={tenant.documentCnpj ? formatCnpjMask(tenant.documentCnpj) : '—'} />
          <InfoRow label="Slug" value={tenant.slug} />
          <InfoRow label="Dono" value={`${ownerName} (${ownerEmail})`} />
          <InfoRow label="WhatsApp" value={tenant.phoneWhatsapp || '—'} />
          <InfoRow label="Email" value={tenant.email || '—'} />
          <InfoRow
            label="Endereço"
            value={
              tenant.addressStreet
                ? `${tenant.addressStreet}, ${tenant.addressNumber || ''} — ${tenant.addressCity}/${tenant.addressState}`
                : '—'
            }
          />
        </InfoCard>

        <InfoCard title="Plano & Assinatura">
          <InfoRow label="Plano" value={formatPlan(tenant.planTier)} />
          <InfoRow label="Ciclo" value={tenant.billingCycle} />
          <InfoRow label="Status" value={tenant.subscriptionStatus} />
          <InfoRow
            label="Trial expira em"
            value={tenant.trialEndsAt ? new Date(tenant.trialEndsAt).toLocaleDateString('pt-BR') : '—'}
          />
          <InfoRow
            label="Cancela em"
            value={tenant.cancelsAt ? new Date(tenant.cancelsAt).toLocaleDateString('pt-BR') : '—'}
          />
          <InfoRow label="Asaas customer" value={tenant.asaasCustomerId || '—'} />
          <InfoRow label="Asaas subscription" value={tenant.asaasSubscriptionId || '—'} />
          <InfoRow label="Origem billing" value={tenant.billingOrigin || '—'} />
          <InfoRow label="Desconto" value={tenant.discountPercent ? `${tenant.discountPercent}%` : '—'} />
          <InfoRow label="Vitalício" value={tenant.isLifetime ? 'Sim' : 'Não'} />
        </InfoCard>

        <InfoCard title="Dados">
          <InfoRow label="Veículos" value={vehicleCount.toString()} />
          <InfoRow label="Leads" value={leadCount.toString()} />
          <InfoRow label="Créditos mensais" value={tenant.aiMonthlyCredits.toString()} />
          <InfoRow label="Créditos top-up" value={tenant.aiTopupCredits.toString()} />
          <InfoRow
            label="Buscas de placa"
            value={`${tenant.plateSearchesUsed} / ${tenant.plateSearchesLimit}`}
          />
          <InfoRow
            label="Onboarding"
            value={tenant.onboardingCompletedAt ? new Date(tenant.onboardingCompletedAt).toLocaleDateString('pt-BR') : 'Incompleto'}
          />
        </InfoCard>

        <InfoCard title="Datas">
          <InfoRow
            label="Criado em"
            value={new Date(tenant.createdAt).toLocaleString('pt-BR')}
          />
          <InfoRow
            label="Atualizado em"
            value={new Date(tenant.updatedAt).toLocaleString('pt-BR')}
          />
          <InfoRow
            label="Último pagamento"
            value={
              tenant.lastPaymentConfirmedAt
                ? new Date(tenant.lastPaymentConfirmedAt).toLocaleDateString('pt-BR')
                : '—'
            }
          />
        </InfoCard>
      </div>

      {/* Action forms */}
      <TenantActions
        tenantId={tenant.id}
        currentPlan={tenant.planTier}
        currentStatus={tenant.subscriptionStatus}
        isDemo={tenant.isDemo}
        subscriptionMeta={{
          billingOrigin: tenant.billingOrigin ?? '',
          discountPercent: tenant.discountPercent ?? null,
          discountNotes: tenant.discountNotes ?? '',
          isLifetime: tenant.isLifetime,
          adminNotes: tenant.adminNotes ?? '',
        }}
      />

      {/* Credit history */}
      {recentCredits.length > 0 && (
        <div className="flex flex-col gap-3">
          <h2 className="text-lg font-medium">Histórico de créditos (últimos 10)</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-white/40 border-b border-white/10">
                <th className="pb-2">Data</th>
                <th className="pb-2">Operação</th>
                <th className="pb-2 text-right">Valor</th>
                <th className="pb-2 text-right">Saldo</th>
                <th className="pb-2">Descrição</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {recentCredits.map((c) => (
                <tr key={c.id}>
                  <td className="py-2 text-white/40">
                    {new Date(c.createdAt).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="py-2">{c.operationType}</td>
                  <td
                    className={`py-2 text-right font-medium ${
                      c.amount > 0 ? 'text-green-400' : 'text-red-400'
                    }`}
                  >
                    {c.amount > 0 ? '+' : ''}
                    {c.amount}
                  </td>
                  <td className="py-2 text-right">{c.balanceAfter}</td>
                  <td className="py-2 text-white/50">{c.description || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function InfoCard({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="bg-white/5 rounded-xl p-5 flex flex-col gap-2">
      <h2 className="text-sm font-medium text-white/60 mb-1">{title}</h2>
      {children}
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-white/40">{label}</span>
      <span className="text-right max-w-[60%] truncate">{value}</span>
    </div>
  )
}

function formatPlan(tier: string) {
  const map: Record<string, string> = {
    test_drive: 'Test-drive',
    start: 'Start',
    turbo: 'Turbo',
  }
  return map[tier] ?? tier
}
