'use client'

import { useState } from 'react'
import { addDomain, removeDomain } from './domains-actions'
import Button from '@/app/components/button'
import {
  GlobeIcon,
  TrashIcon,
  CopyIcon,
  CheckIcon,
} from 'lucide-react'
import type { TenantDomain } from '@/types'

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

export default function DomainsSection({
  domains: initialDomains,
}: {
  domains: TenantDomain[]
}) {
  const [domains, setDomains] = useState(initialDomains)
  const [domainInput, setDomainInput] = useState('')
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copiedToken, setCopiedToken] = useState<string | null>(null)

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!domainInput.trim()) return

    setAdding(true)
    setError(null)

    const result = await addDomain(domainInput.trim())

    if (result.success) {
      setDomainInput('')
      // Refresh will come from revalidatePath, but update local state optimistically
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
    }
  }

  function copyToClipboard(text: string, id: string) {
    navigator.clipboard.writeText(text)
    setCopiedToken(id)
    setTimeout(() => setCopiedToken(null), 2000)
  }

  return (
    <section className="flex flex-col gap-4 bg-white/5 rounded-xl p-6">
      <div>
        <h2 className="text-lg font-semibold">Domínio personalizado</h2>
        <p className="text-sm text-white/50 mt-1">
          Configure um domínio próprio para sua vitrine.
        </p>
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
            const cnameTarget = `${d.verificationToken}.verify.controle.autos`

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
                  <button
                    onClick={() => handleRemove(d.id)}
                    className="text-white/30 hover:text-red-400 transition-colors"
                    title="Remover domínio"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>

                {d.status === 'pending' && (
                  <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-lg p-3 text-sm">
                    <p className="text-yellow-400 font-medium mb-2">
                      Configure o registro DNS
                    </p>
                    <p className="text-white/60 mb-2">
                      Aponte um registro <code className="text-white/80">CNAME</code> no seu provedor de DNS:
                    </p>
                    <div className="flex items-center gap-2 bg-white/5 rounded-md px-3 py-2 font-mono text-xs">
                      <span className="text-white/50">
                        {d.domain} →
                      </span>
                      <span className="text-white flex-1">{cnameTarget}</span>
                      <button
                        onClick={() => copyToClipboard(cnameTarget, d.id)}
                        className="text-white/30 hover:text-white transition-colors"
                        title="Copiar"
                      >
                        {copiedToken === d.id ? (
                          <CheckIcon className="w-3.5 h-3.5 text-green-400" />
                        ) : (
                          <CopyIcon className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
