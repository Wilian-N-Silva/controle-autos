'use client'

import { Document, pdf } from '@react-pdf/renderer'
import { useEffect, useMemo, useState } from 'react'
import { templates } from './templates'
import type { TemplateName, VehicleWithTenant } from './types'

type Props = {
  vehicle: VehicleWithTenant
  qrUrl: string
  templateName: TemplateName
}

export default function PdfViewer({ vehicle, qrUrl, templateName }: Props) {
  const Template = templates[templateName].component

  const doc = useMemo(() => (
    <Document>
      <Template vehicle={vehicle} qrUrl={qrUrl} />
    </Document>
  ), [Template, qrUrl, vehicle])

  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    let objectUrl: string | null = null

    Promise.resolve()
      .then(() => {
        if (cancelled) return null
        setGenerating(true)
        setError(null)
        setPreviewUrl(null)
        return pdf(doc).toBlob()
      })
      .then((blob) => {
        if (cancelled || !blob) return
        objectUrl = URL.createObjectURL(blob)
        setPreviewUrl(objectUrl)
      })
      .catch(() => {
        if (!cancelled) {
          setError('Nao foi possivel gerar o PDF. Recarregue a pagina e tente novamente.')
        }
      })
      .finally(() => {
        if (!cancelled) setGenerating(false)
      })

    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [doc])

  async function handleDownload() {
    try {
      setError(null)
      const blob = await pdf(doc).toBlob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `qr-${vehicle.shortCode}-${templateName}.pdf`
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 0)
    } catch {
      setError('Nao foi possivel baixar o PDF. Recarregue a pagina e tente novamente.')
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <button
        type="button"
        onClick={handleDownload}
        disabled={generating}
        className="self-start px-6 py-2 rounded-full bg-white text-black font-medium text-sm hover:bg-gray-200 transition-colors disabled:cursor-wait disabled:opacity-60"
      >
        {generating ? 'Gerando PDF...' : 'Baixar PDF'}
      </button>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="rounded-xl border border-white/10 bg-white/5 p-4 flex justify-center">
        {previewUrl ? (
          <iframe
            id="pdf-preview"
            title={`PDF QR ${vehicle.shortCode}`}
            src={previewUrl}
            className="w-full h-[700px] rounded-lg bg-white"
          />
        ) : (
          <div className="flex h-[700px] w-full items-center justify-center rounded-lg bg-white text-sm text-zinc-500">
            {generating ? 'Gerando preview...' : 'Preview indisponivel'}
          </div>
        )}
      </div>
    </div>
  )
}
