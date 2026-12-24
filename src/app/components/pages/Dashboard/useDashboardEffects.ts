import { useEffect } from "react";
import type { User } from "firebase/auth";
import { useJoinGroup } from "@/src/hooks/useGroups";
import { logger } from "@/src/lib/logger";
import { takeInvite } from "@/src/lib/pending-invite";
import { useWhatsNew } from "@/src/hooks/useWhatsNew";

/** Joins the group a visitor was invited to when signing up didn't lead back to the invite page. */
function useInviteAutoJoin() {
  const { mutate: joinGroup } = useJoinGroup();

  useEffect(() => {
    const groupCode = takeInvite();
    if (!groupCode) return;
    joinGroup({ groupCode }, { onError: (error) => logger.warn("Couldn't join the invited group", error) });
  }, [joinGroup]);
}

export function useDashboardEffects(user: User | null) {
  useInviteAutoJoin();
  return useWhatsNew(!!user);
}
