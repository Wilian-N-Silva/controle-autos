'use server'

import { getTenant } from '@/lib/auth/get-tenant'
import {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
} from '@/lib/notifications'
import { revalidatePath } from 'next/cache'

export async function fetchNotifications() {
  const { tenant } = await getTenant()
  const [items, unreadCount] = await Promise.all([
    getNotifications(tenant.id),
    getUnreadCount(tenant.id),
  ])
  return { items, unreadCount }
}

export async function readNotification(notificationId: string) {
  const { tenant } = await getTenant()
  await markAsRead(notificationId, tenant.id)
  revalidatePath('/', 'layout')
}

export async function readAllNotifications() {
  const { tenant } = await getTenant()
  await markAllAsRead(tenant.id)
  revalidatePath('/', 'layout')
}
