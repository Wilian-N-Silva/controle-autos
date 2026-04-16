export default function StoreUnavailable({ businessName }: { businessName: string }) {
  return (
    <div className="max-w-md mx-auto px-4 py-24 text-center">
      <h1 className="text-xl font-bold text-gray-900 mb-3">
        Loja temporariamente indisponivel
      </h1>
      <p className="text-gray-500">
        A vitrine de <strong>{businessName}</strong> esta temporariamente fora do ar.
        Entre em contato diretamente com a loja para mais informacoes.
      </p>
    </div>
  )
}
