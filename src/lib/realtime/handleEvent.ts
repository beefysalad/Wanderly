import type { QueryClient } from "@tanstack/react-query";
import type { RealtimeEvent } from "@/src/shared/realtime";
import { announce, type Announcement } from "./announcement";
import { forgetGroup, forgetTrip, refresh, staleKeys } from "./refresh";

interface HandleEventContext {
  queryClient: QueryClient;
  /** The signed-in person's id, to skip toasts for their own changes; null for a guest. */
  userId: string | null;
  /** Whether a page of this group is open. */
  isOpen: (groupId: string) => boolean;
  show: (announcement: Announcement) => void;
}

/** Refreshes what an event changed, and tells the person when it's about the group they have open. */
export async function handleRealtimeEvent(event: RealtimeEvent, context: HandleEventContext) {
  const { queryClient, userId, isOpen, show } = context;
  const quiet =
    !("groupId" in event) || !isOpen(event.groupId) || (!!event.actorId && event.actorId === userId);

  // A deleted item's name is only here until the refetch; a new one's only after it.
  const deleted = event.type.endsWith(":deleted");
  const before = !quiet && deleted ? announce(queryClient, event) : null;

  if (event.type === "group:left" || event.type === "group:deleted") {
    forgetGroup(queryClient, event.groupId);
  } else if (event.type === "trip:deleted") {
    forgetTrip(queryClient, event.tripId);
  }
  await refresh(queryClient, staleKeys(event));

  const announcement = quiet ? null : deleted ? before : announce(queryClient, event);
  // They may have left the page or switched accounts during the refetch.
  if (announcement && "groupId" in event && isOpen(event.groupId)) show(announcement);
}
