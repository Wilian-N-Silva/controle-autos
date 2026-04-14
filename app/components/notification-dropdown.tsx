'use client'

import { useState, useEffect, useRef, useTransition, useCallback } from 'react'
import { BellIcon, BellRingIcon, CheckCheckIcon, UsersIcon, CreditCardIcon, AlertCircleIcon, InfoIcon } from 'lucide-react'
import {
  fetchNotifications,
  readNotification,
  readAllNotifications,
} from '@/app/platform/(dashboard)/notification-actions'
import { useBrowserNotifications } from '@/lib/hooks/use-browser-notifications'
import type { Notification } from '@/types'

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
  const { permission, requestPermission, showNotification } = useBrowserNotifications()

  const loadNotifications = useCallback(() => {
    startTransition(async () => {
      const data = await fetchNotifications()

      // Trigger OS notification if new unread items appeared since last poll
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

  // Load notifications on mount and when opened
  useEffect(() => {
    loadNotifications()
  }, [loadNotifications])

  useEffect(() => {
    if (open) loadNotifications()
  }, [open, loadNotifications])

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  // Poll every 30s for new notifications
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
      <button
        onClick={() => setOpen(!open)}
        className="relative inline-flex items-center justify-center w-10 h-10 rounded-full border border-white/20 bg-transparent hover:bg-white/10 transition-colors"
      >
        <BellIcon className="w-5 h-5 text-white" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 w-96 bg-nocturne-800 border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <span className="font-semibold text-sm">Notificações</span>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors"
              >
                <CheckCheckIcon className="w-3.5 h-3.5" />
                Marcar todas como lidas
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-96 overflow-y-auto">
            {items.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-white/40">
                Nenhuma notificação
              </div>
            ) : (
              items.map((notif) => {
                const Icon = typeIcons[notif.type] ?? InfoIcon
                return (
                  <button
                    key={notif.id}
                    onClick={() => handleClickNotification(notif)}
                    className={`w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-white/5 transition-colors ${
                      !notif.read ? 'bg-blue-500/5' : ''
                    }`}
                  >
                    <div
                      className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${
                        !notif.read
                          ? 'bg-blue-500/20 text-blue-400'
                          : 'bg-white/5 text-white/40'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm leading-tight ${
                          !notif.read ? 'font-medium text-white' : 'text-white/70'
                        }`}
                      >
                        {notif.title}
                      </p>
                      {notif.body && (
                        <p className="text-xs text-white/40 mt-0.5 truncate">
                          {notif.body}
                        </p>
                      )}
                      <p className="text-[11px] text-white/30 mt-1">
                        {timeAgo(new Date(notif.createdAt))}
                      </p>
                    </div>
                    {!notif.read && (
                      <span className="shrink-0 w-2 h-2 mt-2 rounded-full bg-blue-400" />
                    )}
                  </button>
                )
              })
            )}
          </div>

          {/* Browser notification permission */}
          {permission === 'default' && (
            <div className="px-4 py-3 border-t border-white/10">
              <button
                onClick={requestPermission}
                className="w-full flex items-center gap-2 justify-center text-xs text-white/50 hover:text-white/70 transition-colors py-1"
              >
                <BellRingIcon className="w-3.5 h-3.5" />
                Ativar notificações no navegador
              </button>
            </div>
          )}
          {permission === 'granted' && (
            <div className="px-4 py-2 border-t border-white/10 text-center">
              <span className="text-[11px] text-green-400/60">
                Notificações do navegador ativas
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
