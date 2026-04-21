import { db } from '@/db'
import { notifications } from '@/db/schema'
import { and, eq, desc, sql } from 'drizzle-orm'
import type { NotificationType } from '@/types'

export async function createNotification(input: {
  tenantId: string
  type: NotificationType
  title: string
  body?: string
  href?: string
}) {
  const [notif] = await db
    .insert(notifications)
    .values(input)
    .returning({ id: notifications.id })

  return notif
}

export async function getNotifications(
  tenantId: string,
  limit = 20,
) {
  return db.query.notifications.findMany({
    where: eq(notifications.tenantId, tenantId),
    orderBy: [desc(notifications.createdAt)],
    limit,
  })
}

export async function getUnreadCount(tenantId: string): Promise<number> {
  const [result] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(notifications)
    .where(
      and(
        eq(notifications.tenantId, tenantId),
        eq(notifications.read, false),
      ),
    )

  return result?.count ?? 0
}

export async function markAsRead(notificationId: string, tenantId: string) {
  await db
    .update(notifications)
    .set({ read: true })
    .where(
      and(
        eq(notifications.id, notificationId),
        eq(notifications.tenantId, tenantId),
      ),
    )
}

export async function markAllAsRead(tenantId: string) {
  await db
    .update(notifications)
    .set({ read: true })
    .where(
      and(
        eq(notifications.tenantId, tenantId),
        eq(notifications.read, false),
      ),
    )
}
