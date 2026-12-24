import { z } from "zod";

export const realtimeTokenSchema = z.object({
  /** A random id kept on a guest's device, so Ably counts the same guest once. */
  guestId: z.uuid().optional(),
});

export type RealtimeTokenBody = z.infer<typeof realtimeTokenSchema>;
