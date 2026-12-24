import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import type { User } from "firebase/auth";
import { useJoinGroup } from "@/src/hooks/useGroups";
import { queryKeys } from "@/src/hooks/queryKeys";
import { useSocket } from "@/src/hooks/useSocket";
import { useWhatsNew } from "@/src/hooks/useWhatsNew";

/** Joins the group a visitor was invited to (the invite page parks the code in localStorage). */
function useInviteAutoJoin() {
  const joinGroup = useJoinGroup();

  useEffect(() => {
    if (localStorage.getItem("fromInvite") === "true" && localStorage.getItem("groupCode")) {
      joinGroup.mutateAsync({ groupCode: localStorage.getItem("groupCode")! });
      localStorage.removeItem("fromInvite");
      localStorage.removeItem("groupCode");
    }
  }, [joinGroup]);
}

/** Refreshes the group list when any group or trip changes elsewhere. */
function useGroupSocketRefresh() {
  const { socket } = useSocket();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!socket) return;

    const refresh = () => queryClient.invalidateQueries({ queryKey: queryKeys.groups.all });
    socket.on("group:updated", refresh);
    socket.on("trip:created", refresh);

    return () => {
      socket.off("group:updated", refresh);
      socket.off("trip:created", refresh);
    };
  }, [socket, queryClient]);
}

export function useDashboardEffects(user: User | null) {
  useInviteAutoJoin();
  useGroupSocketRefresh();
  return useWhatsNew(!!user);
}
