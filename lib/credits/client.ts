export const CREDIT_UPDATE_EVENT = 'credit-update'

export function refreshCreditBadge(): void {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new Event(CREDIT_UPDATE_EVENT))
}
