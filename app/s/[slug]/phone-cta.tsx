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
      className="inline-flex items-center justify-center gap-2 rounded-md bg-[var(--tenant-primary)] px-6 py-3 font-medium text-[var(--tenant-on-primary)] transition-colors hover:bg-[var(--tenant-primary-hover)] hover:text-[var(--tenant-on-primary-hover)]"
    >
      <Phone className="w-5 h-5" />
      Ligar agora
    </a>
  )
}
