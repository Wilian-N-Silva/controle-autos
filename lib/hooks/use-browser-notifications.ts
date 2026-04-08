'use client'

import { useState, useEffect, useCallback } from 'react'

type BrowserNotificationState = 'default' | 'granted' | 'denied' | 'unsupported'

export function useBrowserNotifications() {
  const [permission, setPermission] = useState<BrowserNotificationState>('default')

  useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermission('unsupported')
      return
    }
    setPermission(Notification.permission as BrowserNotificationState)
  }, [])

  const requestPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported'
    const result = await Notification.requestPermission()
    setPermission(result as BrowserNotificationState)
    return result
  }, [])

  const showNotification = useCallback(
    (title: string, options?: { body?: string; icon?: string; tag?: string; onClick?: () => void }) => {
      if (permission !== 'granted') return

      // Don't show OS notification if tab is focused
      if (document.hasFocus()) return

      const notif = new Notification(title, {
        body: options?.body,
        icon: options?.icon ?? '/logo_controle-autos_neutral-50.svg',
        tag: options?.tag,
      })

      if (options?.onClick) {
        notif.onclick = () => {
          window.focus()
          options.onClick!()
          notif.close()
        }
      }
    },
    [permission],
  )

  return { permission, requestPermission, showNotification }
}
