import type { QueryClient } from "@tanstack/react-query";
import type { RealtimeEvent } from "@/src/shared/realtime";
import { cachedExpense, cachedGroup } from "./cache";

export interface Announcement {
  tone: "success" | "info" | "error";
  message: string;
  /** The item's name, when this browser has it. */
  description?: string;
}

const NOUNS = { trip: "a trip", activity: "an activity", expense: "an expense" } as const;
const ACTIONS = {
  created: { tone: "success", verb: "created" },
  updated: { tone: "info", verb: "updated" },
  locked: { tone: "success", verb: "locked in" },
  deleted: { tone: "error", verb: "deleted" },
} as const;

/**
 * The toast for a change, worded from data the person can already see, since the event only has IDs.
 * Null for events that only refresh the page.
 */
export function announce(queryClient: QueryClient, event: RealtimeEvent): Announcement | null {
  const [subject, action] = event.type.split(":");
  if (!(subject in NOUNS) || !(action in ACTIONS) || !("tripId" in event)) return null;

  const group = cachedGroup(queryClient, event.groupId);
  const actorEmail = Object.entries(group?.memberIds ?? {}).find(([, id]) => id === event.actorId)?.[0];
  const actor = (actorEmail && group?.memberNames?.[actorEmail]) || "Someone";

  const trip = group?.trips?.find(({ id }) => id === event.tripId);
  let description = trip?.name;
  if (subject === "activity" && "itemId" in event) {
    description = trip?.activities?.find(({ id }) => id === event.itemId)?.title;
  } else if (subject === "expense" && "itemId" in event) {
    description = cachedExpense(queryClient, event.tripId, event.itemId)?.description;
  }

  const { tone, verb } = ACTIONS[action as keyof typeof ACTIONS];
  return {
    tone,
    message: `${actor} ${verb} ${NOUNS[subject as keyof typeof NOUNS]}`,
    description,
  };
}
