import { useEffect } from "react";
import { useJoinGroup } from "@/src/hooks/useGroups";
import { logger } from "@/src/lib/logger";
import { takeInvite } from "@/src/lib/pending-invite";
import type { SessionUser } from "@/src/hooks/useSession";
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

export function useDashboardEffects(user: SessionUser | null) {
  useInviteAutoJoin();
  return useWhatsNew(!!user);
}
