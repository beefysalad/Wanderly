import { z } from "zod";

/**
 * Live updates, sent through Ably. An event says that something changed and carries IDs only: the
 * browser refetches, and builds its toast from data the person can already see. Never add names,
 * titles, amounts or emails here; `idSchema` rejects anything that isn't shaped like an ID.
 */
const idSchema = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/);

const groupEvent = { groupId: idSchema, actorId: idSchema.optional() };
const tripEvent = { ...groupEvent, tripId: idSchema };
const itemEvent = { ...tripEvent, itemId: idSchema };

export const realtimeEventSchema = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("group:updated"), ...groupEvent }),
  z.strictObject({ type: z.literal("group:deleted"), ...groupEvent }),
  /** Sent only to the person who left, so their other tabs drop the group. */
  z.strictObject({ type: z.literal("group:left"), ...groupEvent }),
  z.strictObject({ type: z.literal("trip:created"), ...tripEvent }),
  z.strictObject({ type: z.literal("trip:updated"), ...tripEvent }),
  /** Someone decided the trip is happening. */
  z.strictObject({ type: z.literal("trip:locked"), ...tripEvent }),
  z.strictObject({ type: z.literal("trip:deleted"), ...tripEvent }),
  /** Someone said whether they are coming. */
  z.strictObject({ type: z.literal("answer:changed"), ...tripEvent }),
  /** An idea was added, voted on or deleted. */
  z.strictObject({ type: z.literal("idea:changed"), ...itemEvent }),
  z.strictObject({ type: z.literal("activity:created"), ...itemEvent }),
  z.strictObject({ type: z.literal("activity:updated"), ...itemEvent }),
  z.strictObject({ type: z.literal("activity:deleted"), ...itemEvent }),
  z.strictObject({ type: z.literal("expense:created"), ...itemEvent }),
  z.strictObject({ type: z.literal("expense:updated"), ...itemEvent }),
  z.strictObject({ type: z.literal("expense:deleted"), ...itemEvent }),
  z.strictObject({ type: z.literal("notifications:changed") }),
]);

export type RealtimeEvent = z.infer<typeof realtimeEventSchema>;
export type GroupRealtimeEvent = Extract<RealtimeEvent, { groupId: string }>;

/** What `POST /api/realtime/token` returns: a signed, listen-only request for one channel. */
export interface RealtimeGrant {
  channel: string;
  /** The signed-in person's database id; null for a guest. */
  userId: string | null;
  tokenRequest: AblyTokenRequest;
}

export interface AblyTokenRequest {
  keyName: string;
  ttl: number;
  capability: string;
  clientId: string;
  timestamp: number;
  nonce: string;
  mac: string;
}
