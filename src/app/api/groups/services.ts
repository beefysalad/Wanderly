import { logger } from "@/src/lib/logger";
import { ForbiddenError, NotFoundError, ValidationError } from "@/src/lib/errors";
import type { DecodedIdToken } from "firebase-admin/auth";
import { NotificationType } from "@prisma/client";
import { syncUserToDatabaseService } from "../sync/syncService";
import { isUniqueConstraintError } from "@/src/lib/prisma-errors";
import { notifyGroupMembers } from "../notifications/notifyMembers";
import { DEMO_GROUP_CODE } from "./demoTrip";
import { generateGroupCode } from "./groupCode";
import {
  addGroupMember,
  createGroupRow,
  deleteGroupRow,
  findGroupById,
  findGroupCodeLookup,
  findGroupMembership,
  findGroupOwnership,
  findGroupWithMembership,
  listGroupMembershipsForUser,
  removeGroupMember,
  updateGroupRow,
  type CreateGroupRow,
} from "./repository";
import type { CreateGroupBody, UpdateGroupBody } from "./schemas";

async function getOrCreateUser(token: DecodedIdToken) {
  return syncUserToDatabaseService(token);
}

const MAX_CODE_ATTEMPTS = 5;

/** Inserts the group, picking a new code whenever another group already has the one drawn. */
async function createGroupWithFreeCode(data: Omit<CreateGroupRow, "code">) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await createGroupRow({ ...data, code: generateGroupCode() });
    } catch (error) {
      if (!isUniqueConstraintError(error) || attempt === MAX_CODE_ATTEMPTS) throw error;
    }
  }
}

export async function createGroupService(token: DecodedIdToken, input: CreateGroupBody) {
  const user = await getOrCreateUser(token);

  const group = await createGroupWithFreeCode({
    name: input.name,
    colorScheme: input.colorScheme,
    emoji: input.emoji,
    createdById: user.id,
  });

  const { emitGroupUpdated } = await import("@/src/lib/socket-events");
  emitGroupUpdated(group.id, group).catch((err) => {
    logger.error("Failed to emit group created event", { error: err });
  });

  logger.info("Group created", { groupId: group.id });
  return group;
}

export async function joinGroupService(token: DecodedIdToken, groupCode: string) {
  if (groupCode.toUpperCase() === DEMO_GROUP_CODE) {
    throw new ForbiddenError("This demo trip is read-only and can't be joined.");
  }

  const user = await getOrCreateUser(token);

  const group = await findGroupCodeLookup(groupCode);
  if (!group) {
    throw new NotFoundError("Group not found");
  }

  const existingMembership = await findGroupMembership(group.id, user.id);
  if (existingMembership) {
    throw new ValidationError("User is already a member of this group");
  }

  await addGroupMember(group.id, user.id, "member");

  const updatedGroup = await findGroupById(group.id);

  await notifyGroupMembers(group.id, user.id, {
    type: NotificationType.group_join,
    title: "New Member Joined",
    message: `${user.name || user.email} joined ${group.name}`,
  });

  if (updatedGroup) {
    const { emitGroupUpdated } = await import("@/src/lib/socket-events");
    emitGroupUpdated(group.id, updatedGroup).catch((err) => {
      logger.error("Failed to emit group updated event on join", { error: err });
    });
  }

  logger.info("User joined group", { userId: user.id, groupId: group.id });

  return updatedGroup!;
}

export async function listGroupsService(token: DecodedIdToken) {
  const user = await getOrCreateUser(token);
  const memberships = await listGroupMembershipsForUser(user.id);
  return memberships.map((m) => m.group);
}

export async function getGroupByIdService(token: DecodedIdToken, groupId: string) {
  const user = await getOrCreateUser(token);

  const membership = await findGroupMembership(groupId, user.id);
  if (!membership) {
    throw new ForbiddenError("User is not a member of this group");
  }

  const group = await findGroupById(groupId);
  if (!group) {
    throw new NotFoundError("Group not found");
  }

  return group;
}

export async function leaveGroupService(token: DecodedIdToken, groupId: string) {
  const user = await getOrCreateUser(token);

  const membership = await findGroupMembership(groupId, user.id);
  if (!membership) {
    throw new ForbiddenError("User is not a member of this group");
  }

  const ownership = await findGroupOwnership(groupId);
  if (!ownership) {
    throw new NotFoundError("Group not found");
  }
  if (ownership.createdById === user.id) {
    throw new ValidationError("Group creator cannot leave the group");
  }

  await removeGroupMember(groupId, user.id);

  await notifyGroupMembers(groupId, user.id, {
    type: NotificationType.group_leave,
    title: "Member Left Group",
    message: `${user.name || user.email} left ${ownership.name}`,
  });

  const updatedGroup = await findGroupById(groupId);
  if (updatedGroup) {
    const { emitGroupUpdated } = await import("@/src/lib/socket-events");
    emitGroupUpdated(groupId, updatedGroup).catch((err) => {
      logger.error("Failed to emit group updated event on leave", { error: err });
    });
  }

  logger.info("User left group", { userId: user.id, groupId });
}

export async function deleteGroupService(token: DecodedIdToken, groupId: string) {
  const user = await getOrCreateUser(token);

  const ownership = await findGroupOwnership(groupId);
  if (!ownership) {
    throw new NotFoundError("Group not found");
  }
  if (ownership.createdById !== user.id) {
    throw new ForbiddenError("Only the group creator can delete the group");
  }

  await deleteGroupRow(groupId);

  const { emitGroupDeleted } = await import("@/src/lib/socket-events");
  emitGroupDeleted(groupId).catch((err) => {
    logger.error("Failed to emit group deleted event", { error: err });
  });

  logger.info("Group deleted", { groupId, deletedBy: user.id });
}

export async function updateGroupService(
  token: DecodedIdToken,
  groupId: string,
  updates: UpdateGroupBody,
) {
  const user = await getOrCreateUser(token);

  const group = await findGroupWithMembership(groupId, user.id);
  if (!group) {
    throw new NotFoundError("Group not found");
  }

  const membership = group.members[0];
  if (!membership) {
    throw new ForbiddenError("User is not a member of this group");
  }

  const isCreator = group.createdById === user.id;
  const isAdmin = membership.role === "admin";
  if (!isCreator && !isAdmin) {
    throw new ForbiddenError("Only group creator or admin can update the group");
  }

  const updatedGroup = await updateGroupRow(groupId, updates);

  const { emitGroupUpdated } = await import("@/src/lib/socket-events");
  emitGroupUpdated(groupId, updatedGroup).catch((err) => {
    logger.error("Failed to emit group updated event", { error: err });
  });

  logger.info("Group updated", { groupId, updatedBy: user.id, updates });
  return updatedGroup;
}

export async function getGroupByIdForGuestService(guestGroupId: string | undefined, groupId: string) {
  const group = await findGroupById(groupId);
  if (!group) {
    throw new NotFoundError("Group not found");
  }

  if (group.code !== DEMO_GROUP_CODE && guestGroupId !== groupId) {
    throw new ForbiddenError("Invalid guest access");
  }

  logger.info("Guest accessed group", { groupId: group.id });
  return group;
}

export async function validateGroupCodeService(code: string) {
  const group = await findGroupCodeLookup(code);
  if (!group) {
    throw new NotFoundError("Group not found");
  }

  logger.info("Group code validated", { groupId: group.id });
  return group;
}
