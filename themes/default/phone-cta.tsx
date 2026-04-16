'use client'

import { Phone } from 'lucide-react'
import { trackPhoneClick } from './track-actions'

type PhoneCtaProps = {
  phone: string
  slug: string
  vehicleId?: string
}

export default function PhoneCta({ phone, slug, vehicleId }: PhoneCtaProps) {
  const cleanPhone = phone.replace(/\D/g, '')
  const href = `tel:+55${cleanPhone}`

  function handleClick() {
    trackPhoneClick(slug, vehicleId ?? null)
  }

  return (
    <a
      href={href}
      onClick={handleClick}
      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors"
    >
      <Phone className="w-5 h-5" />
      Ligar agora
    </a>
  )
}
