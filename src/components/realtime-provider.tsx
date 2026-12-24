"use client";

import { createContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/src/lib/axios";
import { useCurrentUser } from "@/src/hooks/useCurrentUser";
import { getGuestSession } from "@/src/lib/guest-session";
import { openRealtimeConnection } from "@/src/lib/realtime/connection";
import { getGuestId } from "@/src/lib/realtime/guestId";
import { handleRealtimeEvent } from "@/src/lib/realtime/handleEvent";
import { forgetGroup, LIVE_KEYS, refresh } from "@/src/lib/realtime/refresh";
import type { RealtimeGrant } from "@/src/shared/realtime";

/** Marks a group as open on screen, so its changes show a toast. Returns the way to undo it. */
type OpenGroup = (groupId: string) => () => void;

export const OpenGroupContext = createContext<OpenGroup | null>(null);

async function fetchGrant(guest: boolean): Promise<RealtimeGrant> {
  const { data } = await api.post<RealtimeGrant>("/realtime/token", guest ? { guestId: getGuestId() } : {});
  return data;
}

/** The guest group can change in another tab, which shares this browser's storage. */
function subscribeToStorage(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}
const guestGroupId = () => getGuestSession()?.groupId ?? null;

/**
 * Keeps the pages inside it live: one Ably connection for whoever is here, a member or a guest with a
 * group code. Mounted by the signed-in and guest layouts only, so public pages never connect.
 */
export function RealtimeProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const { user, loading } = useCurrentUser();
  const guestGroup = useSyncExternalStore(subscribeToStorage, guestGroupId, () => null);
  const openGroups = useRef<string[]>([]);

  // Requests use the account when there is one, even with a guest session around.
  const guest = !user;
  const identity = loading ? null : user ? `user:${user.uid}` : guestGroup && `guest:${guestGroup}`;

  // A guest who moved to another group (in another tab) can't see the last one any more. This doesn't
  // wait for a live update, so it holds while Ably is down.
  const visiting = loading || user ? null : guestGroup;
  const lastVisited = useRef(visiting);
  useEffect(() => {
    const last = lastVisited.current;
    lastVisited.current = visiting;
    if (last && last !== visiting) forgetGroup(queryClient, last);
  }, [visiting, queryClient]);

  useEffect(() => {
    if (!identity) return;
    let current = true;
    const connection = openRealtimeConnection({
      fetchGrant: () => fetchGrant(guest),
      loadCreateClient: async () => (await import("@ably/pubsub-device")).createClient,
      onEvent: (event, userId) =>
        void handleRealtimeEvent(event, {
          queryClient,
          userId,
          isOpen: (groupId) => current && openGroups.current.includes(groupId),
          show: ({ tone, message, description }) => toast[tone](message, { description }),
        }),
      onGap: () => void refresh(queryClient, LIVE_KEYS),
    });
    return () => {
      current = false;
      connection.close();
    };
  }, [identity, guest, queryClient]);

  const [openGroup] = useState<OpenGroup>(() => (groupId: string) => {
    openGroups.current.push(groupId);
    return () => {
      openGroups.current.splice(openGroups.current.indexOf(groupId), 1);
    };
  });

  return <OpenGroupContext.Provider value={openGroup}>{children}</OpenGroupContext.Provider>;
}
