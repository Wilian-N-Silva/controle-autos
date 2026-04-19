'use client'

import { useState, useEffect, useRef, useTransition, useCallback } from 'react'
import {
  BellIcon,
  BellRingIcon,
  CheckCheckIcon,
  UsersIcon,
  CreditCardIcon,
  AlertCircleIcon,
  InfoIcon,
} from 'lucide-react'
import {
  fetchNotifications,
  readNotification,
  readAllNotifications,
} from '@/app/platform/(dashboard)/notification-actions'
import { useBrowserNotifications } from '@/lib/hooks/use-browser-notifications'
import type { Notification } from '@/types'
import { Badge } from '@/app/components/ui/badge'
import { Button } from '@/app/components/ui/button'
import { cn } from '@/lib/utils/cn'

const typeIcons: Record<string, typeof UsersIcon> = {
  new_lead: UsersIcon,
  payment_confirmed: CreditCardIcon,
  trial_expiring: AlertCircleIcon,
  system: InfoIcon,
}

function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
  if (seconds < 60) return 'agora'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}min`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h`
  const days = Math.floor(hours / 24)
  return `${days}d`
}

export default function NotificationDropdown() {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [, startTransition] = useTransition()
  const dropdownRef = useRef<HTMLDivElement>(null)
  const prevUnreadRef = useRef(0)
  const { permission, requestPermission, showNotification } =
    useBrowserNotifications()

  const loadNotifications = useCallback(() => {
    startTransition(async () => {
      const data = await fetchNotifications()

      if (data.unreadCount > prevUnreadRef.current && prevUnreadRef.current >= 0) {
        const newest = data.items.find((n) => !n.read)
        if (newest) {
          showNotification(newest.title, {
            body: newest.body ?? undefined,
            tag: newest.id,
            onClick: () => {
              if (newest.href) window.location.href = newest.href
            },
          })
        }
      }
      prevUnreadRef.current = data.unreadCount

      setItems(data.items)
      setUnreadCount(data.unreadCount)
    })
  }, [showNotification, startTransition])

  useEffect(() => {
    loadNotifications()
  }, [loadNotifications])

  useEffect(() => {
    if (open) loadNotifications()
  }, [open, loadNotifications])

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  useEffect(() => {
    const interval = setInterval(loadNotifications, 30000)
    return () => clearInterval(interval)
  }, [loadNotifications])

  function handleClickNotification(notif: Notification) {
    if (!notif.read) {
      startTransition(async () => {
        await readNotification(notif.id)
        setItems((prev) =>
          prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n)),
        )
        setUnreadCount((c) => Math.max(0, c - 1))
      })
    }
    if (notif.href) {
      window.location.assign(notif.href)
    }
    setOpen(false)
  }

  function handleMarkAllRead() {
    startTransition(async () => {
      await readAllNotifications()
      setItems((prev) => prev.map((n) => ({ ...n, read: true })))
      setUnreadCount(0)
    })
  }

  return (
    <div ref={dropdownRef} className="relative">
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={() => setOpen(!open)}
        className="relative rounded-full"
        aria-label="Abrir notificacoes"
      >
        <BellIcon className="h-5 w-5" />
        {unreadCount > 0 && (
          <Badge
            variant="destructive"
            className="absolute -right-1 -top-1 flex h-5 min-w-5 justify-center px-1 text-[10px]"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </Badge>
        )}
      </Button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-[calc(100vw-2rem)] max-w-96 overflow-hidden rounded-lg border border-border bg-popover text-popover-foreground shadow-xl">
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
            <span className="font-semibold text-sm">Notificacoes</span>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1 text-xs text-[var(--accent-fg)] transition-colors hover:text-[var(--accent-fg-hover)]"
              >
                <CheckCheckIcon className="h-3.5 w-3.5" />
                Marcar todas como lidas
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {items.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                Nenhuma notificacao
              </div>
            ) : (
              items.map((notif) => {
                const Icon = typeIcons[notif.type] ?? InfoIcon
                return (
                  <button
                    key={notif.id}
                    onClick={() => handleClickNotification(notif)}
                    className={cn(
                      'flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-accent hover:text-accent-foreground',
                      !notif.read && 'bg-[var(--accent-bg-subtle)]',
                    )}
                  >
                    <div
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-md',
                        !notif.read
                          ? 'bg-[var(--accent-bg-subtle-hover)] text-[var(--accent-fg)]'
                          : 'bg-muted text-muted-foreground',
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          'text-sm leading-tight',
                          !notif.read
                            ? 'font-medium text-foreground'
                            : 'text-muted-foreground',
                        )}
                      >
                        {notif.title}
                      </p>
                      {notif.body && (
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {notif.body}
                        </p>
                      )}
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {timeAgo(new Date(notif.createdAt))}
                      </p>
                    </div>
                    {!notif.read && (
                      <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[var(--accent-fg)]" />
                    )}
                  </button>
                )
              })
            )}
          </div>

          {permission === 'default' && (
            <div className="border-t border-border px-4 py-3">
              <button
                onClick={requestPermission}
                className="flex w-full items-center justify-center gap-2 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                <BellRingIcon className="h-3.5 w-3.5" />
                Ativar notificacoes no navegador
              </button>
            </div>
          )}
          {permission === 'granted' && (
            <div className="border-t border-border px-4 py-2 text-center">
              <span className="text-[11px] text-[var(--status-success-fg)]">
                Notificacoes do navegador ativas
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
