'use client'

import { MessageCircle } from 'lucide-react'
import { trackWhatsAppClick } from './track-actions'

type WhatsAppCtaProps = {
  phone: string
  vehicleTitle: string
  slug: string
  vehicleId?: string
}

export default function WhatsAppCta({
  phone,
  vehicleTitle,
  slug,
  vehicleId,
}: WhatsAppCtaProps) {
  const cleanPhone = phone.replace(/\D/g, '')
  const message = encodeURIComponent(
    `Olá! Vi o ${vehicleTitle} no site e gostaria de mais informações.`,
  )
  const href = `https://wa.me/55${cleanPhone}?text=${message}`

  function handleClick() {
    trackWhatsAppClick(slug, vehicleId ?? null)
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className="inline-flex items-center justify-center gap-2 rounded-md bg-green-600 px-6 py-3 font-medium text-white transition-colors hover:bg-green-700"
    >
      <MessageCircle className="w-5 h-5" />
      Chamar no WhatsApp
    </a>
  )
}
