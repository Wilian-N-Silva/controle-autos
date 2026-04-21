'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import { templates, templateNames } from './templates'
import type { TemplateName, VehicleWithTenant } from './types'
import { buildShortLinkUrl } from './format-helpers'

const PDFViewer = dynamic(
  () => import('./pdf-viewer'),
  { ssr: false, loading: () => <PdfSkeleton /> },
)

type Props = {
  vehicle: VehicleWithTenant
}

export default function QrPrintClient({ vehicle }: Props) {
  const [selected, setSelected] = useState<TemplateName>('classico')
  const qrUrl = buildShortLinkUrl(vehicle.shortCode)

  return (
    <div className="flex flex-col gap-6">
      {/* Template selector */}
      <div className="flex items-center gap-4">
        <div className="flex gap-2">
          {templateNames.map((name) => (
            <button
              key={name}
              onClick={() => setSelected(name)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selected === name
                  ? 'bg-blue-600 text-white'
                  : 'bg-white/10 text-white/60 hover:bg-white/20'
              }`}
            >
              {templates[name].label}
            </button>
          ))}
        </div>
      </div>

      {/* PDF preview + download */}
      <PDFViewer
        vehicle={vehicle}
        qrUrl={qrUrl}
        templateName={selected}
      />
    </div>
  )
}

function PdfSkeleton() {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-4 h-[600px] flex items-center justify-center">
      <p className="text-white/40 text-sm animate-pulse">Carregando PDF...</p>
    </div>
  )
}
