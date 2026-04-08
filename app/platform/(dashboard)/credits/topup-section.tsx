'use client'

import { useState, useTransition } from 'react'
import { purchaseTopup } from './actions'
import { TOPUP_PACKAGES } from '@/lib/credits/topup-packages'
import { ShoppingCartIcon, ExternalLinkIcon } from 'lucide-react'

export default function TopupSection({ planTier }: { planTier: string }) {
  const [isPending, startTransition] = useTransition()
  const [result, setResult] = useState<{
    success: boolean
    message: string
    invoiceUrl?: string | null
  } | null>(null)

  if (planTier === 'test_drive') {
    return (
      <div className="bg-white/5 rounded-xl p-4 text-center">
        <p className="text-sm text-white/40">
          Recargas de créditos estão disponíveis nos planos Start e Turbo.
        </p>
      </div>
    )
  }

  function handlePurchase(packageId: string) {
    setResult(null)
    startTransition(async () => {
      const res = await purchaseTopup(packageId)
      if (res.success) {
        setResult({
          success: true,
          message: 'Pagamento criado! Clique no link para pagar.',
          invoiceUrl: res.invoiceUrl,
        })
      } else {
        setResult({
          success: false,
          message: res.error ?? 'Erro ao criar pagamento',
        })
      }
    })
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-3 gap-3">
        {TOPUP_PACKAGES.map((pkg) => (
          <button
            key={pkg.id}
            onClick={() => handlePurchase(pkg.id)}
            disabled={isPending}
            className="flex flex-col items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-blue-500/30 rounded-xl p-4 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ShoppingCartIcon className="w-5 h-5 text-blue-400" />
            <span className="text-sm font-medium">{pkg.credits} créditos</span>
            <span className="text-lg font-bold text-blue-400">
              R$ {(pkg.priceInCents / 100).toFixed(2).replace('.', ',')}
            </span>
          </button>
        ))}
      </div>

      {result && (
        <div
          className={`px-4 py-3 rounded-lg text-sm ${
            result.success
              ? 'bg-green-500/10 text-green-400 border border-green-500/20'
              : 'bg-red-500/10 text-red-400 border border-red-500/20'
          }`}
        >
          <p>{result.message}</p>
          {result.invoiceUrl && (
            <a
              href={result.invoiceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 mt-2 text-blue-400 hover:text-blue-300 font-medium"
            >
              Abrir pagamento
              <ExternalLinkIcon className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      )}
    </div>
  )
}
