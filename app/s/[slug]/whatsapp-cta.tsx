'use client'

import { MessageCircle } from 'lucide-react'
import { trackWhatsAppClick } from './track-actions'

type WhatsAppCtaProps = {
  phone: string
  vehicleTitle: string
  tenantId: string
  vehicleId?: string
}

export default function WhatsAppCta({
  phone,
  vehicleTitle,
  tenantId,
  vehicleId,
}: WhatsAppCtaProps) {
  const cleanPhone = phone.replace(/\D/g, '')
  const message = encodeURIComponent(
    `Olá! Vi o ${vehicleTitle} no site e gostaria de mais informações.`,
  )
  const href = `https://wa.me/55${cleanPhone}?text=${message}`

  function handleClick() {
    trackWhatsAppClick(tenantId, vehicleId ?? null)
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-green-600 text-white font-medium hover:bg-green-700 transition-colors"
    >
      <MessageCircle className="w-5 h-5" />
      Chamar no WhatsApp
    </a>
  )
}
