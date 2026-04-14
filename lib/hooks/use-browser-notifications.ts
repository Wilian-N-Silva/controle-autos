'use client'

import { useCallback, useRef, useSyncExternalStore } from 'react'

type BrowserNotificationState = 'default' | 'granted' | 'denied' | 'unsupported'

function getClientPermission(): BrowserNotificationState {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported'
  return Notification.permission as BrowserNotificationState
}

function getServerPermission(): BrowserNotificationState {
  return 'default'
}

export function useBrowserNotifications() {
  const overrideRef = useRef<BrowserNotificationState | null>(null)
  const listenersRef = useRef(new Set<() => void>())

  const subscribe = useCallback((cb: () => void) => {
    listenersRef.current.add(cb)
    return () => {
      listenersRef.current.delete(cb)
    }
  }, [])

  const getSnapshot = useCallback(
    () => overrideRef.current ?? getClientPermission(),
    [],
  )

  const permission = useSyncExternalStore(subscribe, getSnapshot, getServerPermission)

  const requestPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported'
    const result = await Notification.requestPermission()
    overrideRef.current = result as BrowserNotificationState
    listenersRef.current.forEach((cb) => cb())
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
