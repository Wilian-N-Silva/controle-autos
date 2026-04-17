'use client'

import { MessageCircle } from 'lucide-react'
import { trackWhatsAppClick } from './track-actions'

export default function StorefrontWhatsAppCta({
  phone,
  slug,
}: {
  phone: string
  slug: string
}) {
  const cleanPhone = phone.replace(/\D/g, '')
  const message = encodeURIComponent('Ola! Vi a vitrine de veiculos e gostaria de atendimento.')

  return (
    <a
      href={`https://wa.me/55${cleanPhone}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackWhatsAppClick(slug, null)}
      className="fixed inset-x-4 bottom-4 z-50 inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white shadow-xl shadow-green-900/20 transition-colors hover:bg-green-700 sm:hidden"
    >
      <MessageCircle className="h-5 w-5" />
      Chamar no WhatsApp
    </a>
  )
}
