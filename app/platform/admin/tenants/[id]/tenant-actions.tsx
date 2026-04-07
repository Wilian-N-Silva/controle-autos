'use client'

import { useState } from 'react'
import { updateTenantPlan, updateTenantStatus, adjustCredits } from '../actions'

export default function TenantActions({
  tenantId,
  currentPlan,
  currentStatus,
}: {
  tenantId: string
  currentPlan: string
  currentStatus: string
}) {
  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-lg font-medium">Ações</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <PlanChangeForm tenantId={tenantId} currentPlan={currentPlan} />
        <StatusChangeForm tenantId={tenantId} currentStatus={currentStatus} />
        <CreditAdjustForm tenantId={tenantId} />
      </div>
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
