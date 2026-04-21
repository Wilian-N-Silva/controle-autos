'use client'

import { useState, useEffect } from 'react'
import { addDomain, removeDomain, verifyDomain, getDomainEntitlement } from './domains-actions'
import type { VerifyResult } from './domains-actions'
import Button from '@/app/components/button'
import {
  GlobeIcon,
  TrashIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  LoaderIcon,
  LockIcon,
  ExternalLinkIcon,
  CopyIcon,
  CheckIcon,
} from 'lucide-react'
import type { TenantDomain } from '@/types'

const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000'
const protocol = rootDomain.includes('localhost') ? 'http' : 'https'
const helpUrl = `${protocol}://ajuda.${rootDomain}/settings/dominio-personalizado`

const inputClass =
  'w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500'

const statusConfig: Record<
  string,
  { label: string; color: string }
> = {
  pending: { label: 'Pendente', color: 'bg-yellow-500/20 text-yellow-400' },
  active: { label: 'Ativo', color: 'bg-green-500/20 text-green-400' },
  failed: { label: 'Falhou', color: 'bg-red-500/20 text-red-400' },
  disabled: { label: 'Desativado', color: 'bg-white/10 text-white/50' },
}

function HealthRow({
  label,
  value,
  action,
  copied,
  onCopy,
}: {
  label: string
  value: string
  action?: string
  copied?: boolean
  onCopy?: () => void
}) {
  return (
    <div className="min-w-0 rounded-lg bg-white/5 p-3">
      <p className="text-xs text-white/35">{label}</p>
      <p className="mt-1 truncate text-sm font-medium text-white/75">{value}</p>
      {onCopy && action && (
        <button
          type="button"
          onClick={onCopy}
          className="mt-2 inline-flex items-center gap-1.5 text-xs text-blue-300 hover:text-blue-200"
        >
          {copied ? <CheckIcon className="h-3.5 w-3.5" /> : <CopyIcon className="h-3.5 w-3.5" />}
          {copied ? 'Copiado' : action}
        </button>
      )}
    </div>
  )
}

export default function DomainsSection({
  domains: initialDomains,
  tenantSlug,
}: {
  domains: TenantDomain[]
  tenantSlug: string
}) {
  const [domains, setDomains] = useState(initialDomains)
  const [domainInput, setDomainInput] = useState('')
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [verifying, setVerifying] = useState<string | null>(null)
  const [verifyResult, setVerifyResult] = useState<Record<string, VerifyResult>>({})
  const [entitlement, setEntitlement] = useState<'included' | 'addon' | 'locked' | null>(null)
  const [copiedValue, setCopiedValue] = useState<string | null>(null)

  function copyToClipboard(value: string) {
    navigator.clipboard.writeText(value)
    setCopiedValue(value)
    setTimeout(() => setCopiedValue(null), 2000)
  }

  useEffect(() => {
    getDomainEntitlement().then(setEntitlement)
  }, [])

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!domainInput.trim()) return

    setAdding(true)
    setError(null)

    const result = await addDomain(domainInput.trim())

    if (result.success) {
      setDomainInput('')
      window.location.reload()
    } else {
      setError(result.error ?? 'Erro ao adicionar')
    }

    setAdding(false)
  }

  async function handleRemove(domainId: string) {
    const result = await removeDomain(domainId)
    if (result.success) {
      setDomains((prev) => prev.filter((d) => d.id !== domainId))
      setVerifyResult((prev) => {
        const next = { ...prev }
        delete next[domainId]
        return next
      })
    }
  }

  async function handleVerify(domainId: string) {
    setVerifying(domainId)
    const result = await verifyDomain(domainId)
    setVerifyResult((prev) => ({ ...prev, [domainId]: result }))

    if (result.status === 'active') {
      setDomains((prev) =>
        prev.map((d) => (d.id === domainId ? { ...d, status: 'active' } : d)),
      )
    }

    setVerifying(null)
  }

  if (entitlement === null) return null

  const activeDomain = domains.find((domain) => domain.status === 'active')
  const storefrontUrl = activeDomain
    ? `https://${activeDomain.domain}`
    : `${protocol}://${tenantSlug}.${rootDomain}`
  const feedUrl = `${protocol}://${rootDomain}/api/feed/${tenantSlug}`
  const lastCheck = domains
    .map((domain) => domain.lastCheckAt)
    .filter(Boolean)
    .sort((a, b) => new Date(b!).getTime() - new Date(a!).getTime())[0]

  if (entitlement === 'locked') {
    return (
      <section className="flex flex-col gap-4 bg-white/5 rounded-xl p-6">
        <div>
          <h2 className="text-lg font-semibold">Dominio personalizado</h2>
          <p className="text-sm text-white/50 mt-1">
            Configure um dominio proprio para sua vitrine.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-white/5 rounded-lg p-4 border border-white/10">
          <LockIcon className="w-5 h-5 text-white/30 shrink-0" />
          <div>
            <p className="text-sm font-medium text-white/70">
              Disponivel nos planos Start e Turbo
            </p>
            <p className="text-xs text-white/40 mt-0.5">
              Faca upgrade do seu plano para usar um dominio personalizado.
            </p>
          </div>
        </div>
        <a
          href={helpUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm text-blue-400 hover:text-blue-300 transition-colors"
        >
          <ExternalLinkIcon className="w-3.5 h-3.5" />
          Saiba como configurar um dominio personalizado
        </a>
      </section>
    )
  }

  return (
    <section className="flex flex-col gap-4 bg-white/5 rounded-xl p-6">
      <div>
        <h2 className="text-lg font-semibold">Dominio personalizado</h2>
        <p className="text-sm text-white/50 mt-1">
          Configure um dominio proprio para sua vitrine.
        </p>
        {entitlement === 'addon' && (
          <p className="text-xs text-blue-400 mt-1">
            Addon disponivel — R$29,90/mes
          </p>
        )}
        <a
          href={helpUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs text-white/40 hover:text-white/60 transition-colors mt-1"
        >
          <ExternalLinkIcon className="w-3 h-3" />
          Como configurar
        </a>
      </div>

      <div className="grid gap-3 rounded-lg border border-white/10 bg-nocturne-950/60 p-4 md:grid-cols-2">
        <HealthRow
          label="Vitrine canonica"
          value={storefrontUrl}
          action="Copiar URL"
          onCopy={() => copyToClipboard(storefrontUrl)}
          copied={copiedValue === storefrontUrl}
        />
        <HealthRow
          label="Feed XML para portais"
          value={feedUrl}
          action="Copiar feed"
          onCopy={() => copyToClipboard(feedUrl)}
          copied={copiedValue === feedUrl}
        />
        <HealthRow
          label="Status do dominio"
          value={
            activeDomain
              ? `Ativo: ${activeDomain.domain}`
              : domains[0]
                ? statusConfig[domains[0].status]?.label ?? domains[0].status
                : 'Sem dominio personalizado'
          }
        />
        <HealthRow
          label="Ultima verificacao"
          value={
            lastCheck
              ? new Date(lastCheck).toLocaleString('pt-BR')
              : 'Ainda nao verificado'
          }
        />
      </div>

      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          type="text"
          value={domainInput}
          onChange={(e) => setDomainInput(e.target.value)}
          placeholder="www.minhaloja.com.br"
          className={inputClass}
        />
        <Button type="submit" loading={adding} size="sm">
          Adicionar
        </Button>
      </form>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {domains.length > 0 && (
        <div className="flex flex-col gap-3 mt-2">
          {domains.map((d) => {
            const status = statusConfig[d.status] ?? statusConfig.pending
            const vr = verifyResult[d.id]
            const isVerifying = verifying === d.id

            return (
              <div
                key={d.id}
                className="flex flex-col gap-3 bg-white/5 rounded-lg p-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <GlobeIcon className="w-4 h-4 text-white/50" />
                    <span className="font-medium">{d.domain}</span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${status.color}`}
                    >
                      {status.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {d.status !== 'active' && (
                      <button
                        onClick={() => handleVerify(d.id)}
                        disabled={isVerifying}
                        className="text-sm text-blue-400 hover:text-blue-300 transition-colors disabled:opacity-50"
                      >
                        {isVerifying ? (
                          <span className="flex items-center gap-1">
                            <LoaderIcon className="w-3.5 h-3.5 animate-spin" />
                            Verificando...
                          </span>
                        ) : (
                          'Verificar agora'
                        )}
                      </button>
                    )}
                    <button
                      onClick={() => handleRemove(d.id)}
                      className="text-white/30 hover:text-red-400 transition-colors"
                      title="Remover dominio"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Verified successfully */}
                {d.status === 'active' && (
                  <div className="flex items-center gap-2 text-green-400 text-sm">
                    <CheckCircleIcon className="w-4 h-4" />
                    Dominio verificado e ativo
                  </div>
                )}

                {/* Verification result with DNS records */}
                {vr && vr.status === 'pending' && vr.dnsRecords && (
                  <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-lg p-4 text-sm">
                    <p className="text-yellow-400 font-medium mb-2">
                      Configure os registros DNS
                    </p>
                    <p className="text-white/60 mb-3">
                      Adicione os seguintes registros no painel do seu provedor de DNS:
                    </p>
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="text-left text-white/40 border-b border-white/10">
                          <th className="pb-2 pr-3 font-medium w-16">Tipo</th>
                          <th className="pb-2 pr-3 font-medium">Nome</th>
                          <th className="pb-2 font-medium">Valor</th>
                        </tr>
                      </thead>
                      <tbody className="font-mono">
                        {vr.dnsRecords.map((record, i) => (
                          <tr key={i} className="border-b border-white/5 last:border-0">
                            <td className="py-2 pr-3 text-white/50">{record.type}</td>
                            <td className="py-2 pr-3 text-white/70">
                              <span className="flex items-center gap-1.5">
                                {record.name}
                                <button
                                  type="button"
                                  onClick={() => copyToClipboard(record.name)}
                                  className="text-white/30 hover:text-white/70 transition-colors shrink-0"
                                  title="Copiar"
                                >
                                  {copiedValue === record.name ? (
                                    <CheckIcon className="w-3.5 h-3.5 text-green-400" />
                                  ) : (
                                    <CopyIcon className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </span>
                            </td>
                            <td className="py-2 text-white">
                              <span className="flex items-center gap-1.5">
                                {record.value}
                                <button
                                  type="button"
                                  onClick={() => copyToClipboard(record.value)}
                                  className="text-white/30 hover:text-white/70 transition-colors shrink-0"
                                  title="Copiar"
                                >
                                  {copiedValue === record.value ? (
                                    <CheckIcon className="w-3.5 h-3.5 text-green-400" />
                                  ) : (
                                    <CopyIcon className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <p className="text-white/40 text-xs mt-3">
                      Alteracoes de DNS podem levar ate 48h para propagar. Clique em &quot;Verificar agora&quot; para checar novamente.
                    </p>
                  </div>
                )}

                {/* Verification failed */}
                {vr && vr.status === 'failed' && (
                  <div className="flex items-center gap-2 text-red-400 text-sm">
                    <AlertCircleIcon className="w-4 h-4" />
                    {vr.error || 'Falha na verificacao'}
                  </div>
                )}

                {/* Initial pending state (before first verify click) */}
                {d.status === 'pending' && !vr && (
                  <p className="text-sm text-white/40">
                    Clique em &quot;Verificar agora&quot; para ver as instrucoes de DNS.
                  </p>
                )}
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
