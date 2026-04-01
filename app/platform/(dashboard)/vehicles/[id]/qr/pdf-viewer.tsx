'use client'

import { useMemo } from 'react'
import { Document, pdf } from '@react-pdf/renderer'
import { templates } from './templates'
import type { TemplateName, VehicleWithTenant } from './types'

type Props = {
  vehicle: VehicleWithTenant
  qrUrl: string
  templateName: TemplateName
}

export default function PdfViewer({ vehicle, qrUrl, templateName }: Props) {
  const Template = templates[templateName].component

  const doc = useMemo(
    () => (
      <Document>
        <Template vehicle={vehicle} qrUrl={qrUrl} />
      </Document>
    ),
    [vehicle, qrUrl, templateName],
  )

  async function handleDownload() {
    const blob = await pdf(doc).toBlob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `qr-${vehicle.shortCode}-${templateName}.pdf`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex flex-col gap-4">
      <button
        onClick={handleDownload}
        className="self-start px-6 py-2 rounded-full bg-white text-black font-medium text-sm hover:bg-gray-200 transition-colors"
      >
        Baixar PDF
      </button>

      <div className="rounded-xl border border-white/10 bg-white/5 p-4 flex justify-center">
        <iframe
          id="pdf-preview"
          className="w-full h-[700px] rounded-lg bg-white"
          ref={(el) => {
            if (!el) return
            pdf(doc)
              .toBlob()
              .then((blob) => {
                el.src = URL.createObjectURL(blob)
              })
          }}
        />
      </div>
    </div>
  )
}
