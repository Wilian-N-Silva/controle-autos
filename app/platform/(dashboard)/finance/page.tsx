import { getBillingHistory } from './actions'

type PaymentPayload = {
  value?: number
  status?: string
  billingType?: string
  invoiceUrl?: string | null
  externalReference?: string | null
}

const EVENT_LABELS: Record<string, string> = {
  PAYMENT_CONFIRMED: 'Pagamento confirmado',
  PAYMENT_RECEIVED: 'Pagamento recebido',
  PAYMENT_OVERDUE: 'Pagamento atrasado',
  PAYMENT_DELETED: 'Pagamento excluído',
  PAYMENT_REFUNDED: 'Pagamento estornado',
  PAYMENT_CREATED: 'Pagamento criado',
  PAYMENT_UPDATED: 'Pagamento atualizado',
}

const STATUS_STYLE: Record<string, string> = {
  CONFIRMED: 'text-green-400',
  RECEIVED: 'text-green-400',
  OVERDUE: 'text-red-400',
  PENDING: 'text-yellow-400',
  REFUNDED: 'text-purple-400',
}

export default async function FinancePage() {
  const events = await getBillingHistory()

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold">Financeiro</h1>

      {events.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
          <p className="text-white/40">Nenhum registro financeiro encontrado</p>
          <p className="text-sm text-white/30">
            Pagamentos e cobranças aparecerão aqui quando processados.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/10 text-xs text-white/40 uppercase">
                <th className="px-4 py-3 font-medium">Data</th>
                <th className="px-4 py-3 font-medium">Evento</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Valor</th>
                <th className="px-4 py-3 font-medium">Método</th>
                <th className="px-4 py-3 font-medium">Referência</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => {
                const payment = (event.payload as { payment?: PaymentPayload })?.payment
                const value = payment?.value
                const status = payment?.status ?? ''
                const billingType = payment?.billingType ?? '—'
                const statusStyle = STATUS_STYLE[status] ?? 'text-white/50'

                return (
                  <tr
                    key={event.id}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors"
                  >
                    <td className="px-4 py-3 text-sm text-white/50">
                      {new Date(event.createdAt).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {EVENT_LABELS[event.eventType] ?? event.eventType}
                    </td>
                    <td className={`px-4 py-3 text-sm font-medium ${statusStyle}`}>
                      {status || '—'}
                    </td>
                    <td className="px-4 py-3 text-sm text-right font-medium">
                      {value != null
                        ? `R$ ${value.toFixed(2)}`
                        : '—'}
                    </td>
                    <td className="px-4 py-3 text-sm text-white/50">
                      {billingType}
                    </td>
                    <td className="px-4 py-3 text-sm text-white/30 max-w-[150px] truncate">
                      {event.asaasPaymentId ?? '—'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
