'use client'

import { useState } from 'react'
import { updateTenantPlan, updateTenantStatus, adjustCredits, updateSubscriptionMetadata, toggleDemoStore } from '../actions'

type SubscriptionMeta = {
  billingOrigin: string
  discountPercent: number | null
  discountNotes: string
  isLifetime: boolean
  adminNotes: string
}

export default function TenantActions({
  tenantId,
  currentPlan,
  currentStatus,
  isDemo,
  subscriptionMeta,
}: {
  tenantId: string
  currentPlan: string
  currentStatus: string
  isDemo: boolean
  subscriptionMeta: SubscriptionMeta
}) {
  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-lg font-medium">Ações</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <PlanChangeForm tenantId={tenantId} currentPlan={currentPlan} />
        <StatusChangeForm tenantId={tenantId} currentStatus={currentStatus} />
        <CreditAdjustForm tenantId={tenantId} />
      </div>
      <SubscriptionMetadataForm tenantId={tenantId} initial={subscriptionMeta} />
      <DemoToggle tenantId={tenantId} initialIsDemo={isDemo} />
    </div>
  )
}

function PlanChangeForm({
  tenantId,
  currentPlan,
}: {
  tenantId: string
  currentPlan: string
}) {
  const [plan, setPlan] = useState(currentPlan)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      await updateTenantPlan(tenantId, plan as 'test_drive' | 'start' | 'turbo')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white/5 rounded-xl p-4 flex flex-col gap-3">
      <h3 className="text-sm font-medium text-white/60">Alterar plano</h3>
      <select
        value={plan}
        onChange={(e) => setPlan(e.target.value)}
        className="bg-white/5 border border-white/10 text-white text-sm rounded-lg px-3 py-2"
      >
        <option value="test_drive">Test-drive</option>
        <option value="start">Start</option>
        <option value="turbo">Turbo</option>
      </select>
      <button
        type="submit"
        disabled={loading || plan === currentPlan}
        className="bg-blue-600 text-white text-sm rounded-lg px-4 py-2 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {loading ? 'Salvando...' : 'Salvar plano'}
      </button>
    </form>
  )
}

function StatusChangeForm({
  tenantId,
  currentStatus,
}: {
  tenantId: string
  currentStatus: string
}) {
  const [status, setStatus] = useState(currentStatus)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      await updateTenantStatus(tenantId, status as 'trialing' | 'pending' | 'active' | 'past_due' | 'canceled')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white/5 rounded-xl p-4 flex flex-col gap-3">
      <h3 className="text-sm font-medium text-white/60">Alterar status</h3>
      <select
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        className="bg-white/5 border border-white/10 text-white text-sm rounded-lg px-3 py-2"
      >
        <option value="trialing">Trialing</option>
        <option value="pending">Pendente</option>
        <option value="active">Ativo</option>
        <option value="past_due">Inadimplente</option>
        <option value="canceled">Cancelado</option>
      </select>
      <button
        type="submit"
        disabled={loading || status === currentStatus}
        className="bg-blue-600 text-white text-sm rounded-lg px-4 py-2 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {loading ? 'Salvando...' : 'Salvar status'}
      </button>
    </form>
  )
}

function CreditAdjustForm({ tenantId }: { tenantId: string }) {
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const num = parseInt(amount, 10)
    if (isNaN(num) || num === 0) return
    setLoading(true)
    try {
      await adjustCredits(tenantId, num, description)
      setAmount('')
      setDescription('')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white/5 rounded-xl p-4 flex flex-col gap-3">
      <h3 className="text-sm font-medium text-white/60">Ajustar créditos</h3>
      <input
        type="number"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        placeholder="Ex: 10 ou -5"
        className="bg-white/5 border border-white/10 text-white text-sm rounded-lg px-3 py-2 placeholder:text-white/30"
      />
      <input
        type="text"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Descrição (opcional)"
        className="bg-white/5 border border-white/10 text-white text-sm rounded-lg px-3 py-2 placeholder:text-white/30"
      />
      <button
        type="submit"
        disabled={loading || !amount || parseInt(amount, 10) === 0}
        className="bg-blue-600 text-white text-sm rounded-lg px-4 py-2 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {loading ? 'Ajustando...' : 'Ajustar'}
      </button>
    </form>
  )
}

function SubscriptionMetadataForm({
  tenantId,
  initial,
}: {
  tenantId: string
  initial: SubscriptionMeta
}) {
  const [billingOrigin, setBillingOrigin] = useState(initial.billingOrigin)
  const [discountPercent, setDiscountPercent] = useState(
    initial.discountPercent?.toString() ?? '',
  )
  const [discountNotes, setDiscountNotes] = useState(initial.discountNotes)
  const [isLifetime, setIsLifetime] = useState(initial.isLifetime)
  const [adminNotes, setAdminNotes] = useState(initial.adminNotes)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      await updateSubscriptionMetadata(tenantId, {
        billingOrigin,
        discountPercent: discountPercent ? parseInt(discountPercent, 10) : null,
        discountNotes,
        isLifetime,
        adminNotes,
      })
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    'bg-white/5 border border-white/10 text-white text-sm rounded-lg px-3 py-2 placeholder:text-white/30'

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white/5 rounded-xl p-5 flex flex-col gap-4"
    >
      <h3 className="text-sm font-medium text-white/60">
        Metadados da assinatura
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-xs text-white/40">Origem do billing</label>
          <select
            value={billingOrigin}
            onChange={(e) => setBillingOrigin(e.target.value)}
            className={inputClass}
          >
            <option value="">Não definido</option>
            <option value="asaas">Asaas (pagamento)</option>
            <option value="admin_granted">Admin (concedido)</option>
            <option value="promotional">Promocional</option>
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs text-white/40">Desconto (%)</label>
          <input
            type="number"
            min="0"
            max="100"
            value={discountPercent}
            onChange={(e) => setDiscountPercent(e.target.value)}
            placeholder="Ex: 50"
            className={inputClass}
          />
        </div>
        <div className="flex flex-col gap-1 md:col-span-2">
          <label className="text-xs text-white/40">Motivo do desconto</label>
          <input
            type="text"
            value={discountNotes}
            onChange={(e) => setDiscountNotes(e.target.value)}
            placeholder="Ex: Parceiro, beta tester, cortesia..."
            className={inputClass}
          />
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={isLifetime}
              onChange={(e) => setIsLifetime(e.target.checked)}
              className="rounded border-white/20 bg-white/5"
            />
            Acesso vitalício
          </label>
        </div>
        <div className="flex flex-col gap-1 md:col-span-2">
          <label className="text-xs text-white/40">Notas internas (admin)</label>
          <textarea
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
            placeholder="Observações internas sobre esta unidade..."
            rows={2}
            className={`${inputClass} resize-y`}
          />
        </div>
      </div>
      <button
        type="submit"
        disabled={loading}
        className="bg-blue-600 text-white text-sm rounded-lg px-4 py-2 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed w-fit"
      >
        {loading ? 'Salvando...' : 'Salvar metadados'}
      </button>
    </form>
  )
}

function DemoToggle({
  tenantId,
  initialIsDemo,
}: {
  tenantId: string
  initialIsDemo: boolean
}) {
  const [isDemo, setIsDemo] = useState(initialIsDemo)
  const [loading, setLoading] = useState(false)

  async function handleToggle() {
    setLoading(true)
    try {
      const next = !isDemo
      await toggleDemoStore(tenantId, next)
      setIsDemo(next)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white/5 rounded-xl p-5 flex items-center justify-between">
      <div>
        <h3 className="text-sm font-medium text-white/60">Loja demo</h3>
        <p className="text-xs text-white/40 mt-0.5">
          Lojas demo não criam leads reais nem enviam notificações.
        </p>
      </div>
      <button
        onClick={handleToggle}
        disabled={loading}
        className={`relative w-11 h-6 rounded-full transition-colors ${
          isDemo ? 'bg-blue-600' : 'bg-white/20'
        } ${loading ? 'opacity-50' : ''}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
            isDemo ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  )
}
