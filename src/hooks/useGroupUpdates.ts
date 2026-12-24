import { useContext, useEffect } from "react";
import { OpenGroupContext } from "@/src/components/realtime-provider";

/** Shows a toast when someone else changes this group. The data itself is refreshed everywhere by `RealtimeProvider`. */
export function useGroupUpdates(groupId: string | undefined) {
  const openGroup = useContext(OpenGroupContext);

  useEffect(() => {
    if (groupId && openGroup) return openGroup(groupId);
  }, [groupId, openGroup]);
}
