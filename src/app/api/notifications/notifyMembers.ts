import type { NotificationType } from "@prisma/client";
import { logger } from "@/src/lib/logger";
import { listGroupMembersForNotify } from "../groups/repository";
import { publishToUsers } from "../realtime/publish";
import { createNotificationRows } from "./repository";

export interface GroupNotificationContent {
  type: NotificationType;
  title: string;
  message: string;
  relatedTripId?: string;
  relatedExpenseId?: string;
  relatedActivityId?: string;
}

/**
 * Creates the same notification for every group member except `excludeUserId`, with one insert, and
 * tells each recipient's browser to refetch. The signal carries nothing: one member's notification
 * text is never sent to anyone else.
 *
 * Never throws: the change being announced is already saved, so a failure here is only logged.
 */
export async function notifyGroupMembers(
  groupId: string,
  excludeUserId: string,
  notification: GroupNotificationContent,
) {
  try {
    const members = await listGroupMembersForNotify(groupId);
    const recipientIds = members.map((member) => member.userId).filter((id) => id !== excludeUserId);
    if (recipientIds.length === 0) return;

    await createNotificationRows(
      recipientIds.map((userId) => ({
        userId,
        type: notification.type,
        title: notification.title,
        message: notification.message,
        relatedGroupId: groupId,
        relatedTripId: notification.relatedTripId ?? null,
        relatedExpenseId: notification.relatedExpenseId ?? null,
        relatedActivityId: notification.relatedActivityId ?? null,
      })),
    );
    publishToUsers(recipientIds, { type: "notifications:changed" });
  } catch (error) {
    logger.error("Failed to notify group members", { groupId, error });
  }
}
