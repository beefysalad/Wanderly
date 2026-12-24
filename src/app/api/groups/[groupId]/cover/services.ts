import type { DecodedIdToken } from "firebase-admin/auth";
import { deleteUnusedImages } from "@/src/app/api/upload/image/unused";
import { ForbiddenError, NotFoundError } from "@/src/lib/errors";
import { logger } from "@/src/lib/logger";
import { storeImage } from "@/src/lib/store-image";
import { publishToGroup } from "../../../realtime/publish";
import { syncUserToDatabaseService } from "../../../sync/syncService";
import { DEMO_GROUP_CODE } from "../../demoTrip";
import { findGroupWithMembership, updateGroupRow } from "../../repository";

/** Any member may change the cover, unlike the name and vibe. */
async function findGroupAsMember(token: DecodedIdToken, groupId: string) {
  const user = await syncUserToDatabaseService(token);
  const group = await findGroupWithMembership(groupId, user.id);
  if (!group) throw new NotFoundError("Group not found");
  if (group.members.length === 0) throw new ForbiddenError("User is not a member of this group");
  if (group.code === DEMO_GROUP_CODE) throw new ForbiddenError("The demo group can't be changed");
  return { user, group };
}

/** Stores a photo and makes it the group's cover. */
export async function setGroupCoverService(token: DecodedIdToken, groupId: string, file: File) {
  const { user, group } = await findGroupAsMember(token, groupId);
  const coverImage = await storeImage(file, "cover");

  let updated;
  try {
    updated = await updateGroupRow(groupId, { coverImage });
  } catch (error) {
    await deleteUnusedImages([coverImage]);
    throw error;
  }

  publishToGroup({ type: "group:updated", groupId, actorId: user.id });
  await deleteUnusedImages([group.coverImage]);
  logger.info("Group cover set", { groupId, userId: user.id });
  return updated;
}

/** Goes back to the vibe's landscape. */
export async function removeGroupCoverService(token: DecodedIdToken, groupId: string) {
  const { user, group } = await findGroupAsMember(token, groupId);
  const updated = await updateGroupRow(groupId, { coverImage: null });

  publishToGroup({ type: "group:updated", groupId, actorId: user.id });
  await deleteUnusedImages([group.coverImage]);
  logger.info("Group cover removed", { groupId, userId: user.id });
  return updated;
}
