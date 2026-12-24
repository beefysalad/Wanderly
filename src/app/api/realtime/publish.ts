import { after } from "next/server";
import { logger } from "@/src/lib/logger";
import { realtimeEventSchema, type GroupRealtimeEvent, type RealtimeEvent } from "@/src/shared/realtime";
import { listGroupMemberIds } from "../groups/repository";
import { ablyKey, batchPublish, guestChannel, memberChannel } from "./ably";

const PUBLISH_TIMEOUT_MS = 5000;
/** Ably's limit for one batch request. */
const MAX_CHANNELS = 100;

/** Guests can't read budgets, so they aren't told about them; `group:left` is only for the leaver. */
const HIDDEN_FROM_GUESTS = new Set<RealtimeEvent["type"]>([
  "budget:changed",
  "group:left",
  "notifications:changed",
]);

interface FailedChannel {
  channel: string;
  error?: { code?: number; message?: string };
}

async function send(channels: string[], event: RealtimeEvent) {
  const key = ablyKey();
  if (!key) {
    logger.warn("Live update skipped: ABLY_API_KEY is not configured", { type: event.type });
    return;
  }
  // Strict: an event that somehow carries anything but IDs is dropped here, not sent.
  const data = realtimeEventSchema.parse(event);

  for (let i = 0; i < channels.length; i += MAX_CHANNELS) {
    const response = await batchPublish(
      key,
      channels.slice(i, i + MAX_CHANNELS),
      data,
      AbortSignal.timeout(PUBLISH_TIMEOUT_MS),
    );
    if (response.ok) continue;

    // A partial failure is also a 400, with one entry per channel.
    const body = await response.json().catch(() => null);
    const failed = ((body?.batchResponse ?? []) as FailedChannel[]).filter((entry) => entry.error);
    logger.error("Live update failed", {
      type: event.type,
      status: response.status,
      code: body?.error?.code,
      failed: failed.map(({ channel, error }) => ({ channel, code: error?.code })),
    });
  }
}

/**
 * Runs once the response is sent, so a slow or broken Ably never delays or fails a save. Call the
 * publishers only after the database write they announce has succeeded.
 */
function later(type: RealtimeEvent["type"], work: () => Promise<void>) {
  try {
    after(async () => {
      try {
        await work();
      } catch (error) {
        logger.error("Live update errored", { type, error });
      }
    });
  } catch (error) {
    logger.error("Live update could not be scheduled", { type, error });
  }
}

/** Tells everyone in the group, as it is when the message goes out: someone who has left isn't told. */
export function publishToGroup(event: GroupRealtimeEvent) {
  later(event.type, async () => {
    const memberIds = await listGroupMemberIds(event.groupId);
    await send(groupChannels(event, memberIds), event);
  });
}

/** `memberIds` are read before the delete, because the memberships go with the group. */
export function publishGroupDeleted(groupId: string, memberIds: string[], actorId: string) {
  const event = { type: "group:deleted", groupId, actorId } as const;
  later(event.type, () => send(groupChannels(event, memberIds), event));
}

export function publishToUsers(userIds: string[], event: RealtimeEvent) {
  if (userIds.length === 0) return;
  later(event.type, () => send(userIds.map(memberChannel), event));
}

function groupChannels(event: GroupRealtimeEvent, memberIds: string[]) {
  const channels = memberIds.map(memberChannel);
  return HIDDEN_FROM_GUESTS.has(event.type) ? channels : [...channels, guestChannel(event.groupId)];
}
