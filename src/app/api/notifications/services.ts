import { NotFoundError } from "@/src/lib/errors";
import { logger } from "@/src/lib/logger";
import type { NotificationType } from "@prisma/client";
import type { Caller } from "@/src/lib/auth/caller";
import { publishToUsers } from "../realtime/publish";
import {
  countUnreadNotifications,
  createNotificationRow,
  findNotificationById,
  listNotificationsByUser,
  markAllNotificationsRead,
  markNotificationRead,
} from "./repository";
import type { ListNotificationsQuery } from "./schemas";

export async function createNotificationService(
  userId: string,
  data: {
    type: NotificationType;
    title: string;
    message: string;
    relatedGroupId?: string;
    relatedTripId?: string;
    relatedExpenseId?: string;
    relatedActivityId?: string;
  },
) {
  const notification = await createNotificationRow({
    userId,
    type: data.type,
    title: data.title,
    message: data.message,
    relatedGroupId: data.relatedGroupId || null,
    relatedTripId: data.relatedTripId || null,
    relatedExpenseId: data.relatedExpenseId || null,
    relatedActivityId: data.relatedActivityId || null,
  });

  publishToUsers([userId], { type: "notifications:changed" });

  logger.info("Notification created", {
    notificationId: notification.id,
    userId,
    type: data.type,
  });

  return notification;
}

export async function listNotificationsService(user: Caller, query: ListNotificationsQuery) {

  const { notifications, total } = await listNotificationsByUser(user.id, query);

  return {
    notifications,
    total,
    hasMore: query.offset + notifications.length < total,
  };
}

export async function markNotificationReadService(user: Caller, notificationId: string) {

  // Someone else's notification is reported as missing rather than confirming it exists.
  const notification = await findNotificationById(notificationId);
  if (!notification || notification.userId !== user.id) {
    throw new NotFoundError("Notification not found");
  }

  if (notification.read) {
    return notification;
  }

  const updated = await markNotificationRead(notificationId);

  logger.info("Notification marked as read", { notificationId, userId: user.id });

  return updated;
}

export async function markAllNotificationsReadService(user: Caller) {

  const result = await markAllNotificationsRead(user.id);

  logger.info("All notifications marked as read", { userId: user.id, count: result.count });

  return result;
}

export async function getUnreadCountService(user: Caller) {

  return { count: await countUnreadNotifications(user.id) };
}
