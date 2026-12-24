import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCurrentUser } from "@/src/hooks/useCurrentUser";
import { useGroups, useJoinGroup } from "@/src/hooks/useGroups";
import { parkInvite, takeInvite } from "@/src/lib/pending-invite";
import { inviteErrorMessage, isAlreadyMember } from "./inviteErrors";

/** Joins a signed-in visitor to the group, once; remembers the invite for a signed-out one. */
export function useInviteJoin(groupCode: string) {
  const router = useRouter();
  const { user, loading: userLoading } = useCurrentUser();
  const { mutateAsync: joinGroup } = useJoinGroup();
  // Only fetch groups when signed in, to avoid 401 errors.
  const { refetch: refetchGroups } = useGroups(!!user);
  const [error, setError] = useState<string | null>(null);
  const attemptedCode = useRef<string | null>(null);

  useEffect(() => {
    if (userLoading) return;
    if (!user) {
      parkInvite(groupCode);
      return;
    }
    if (attemptedCode.current === groupCode) return;
    attemptedCode.current = groupCode;
    // This page handles the invite now, so the dashboard must not join again.
    takeInvite();

    const join = async () => {
      const code = groupCode.toUpperCase();
      try {
        const { group } = await joinGroup({ groupCode: code });
        router.push(`/group/${group.id}`);
      } catch (err) {
        if (!isAlreadyMember(err)) {
          setError(inviteErrorMessage(err));
          return;
        }
        const { data } = await refetchGroups();
        const existing = data?.groups.find((group) => group.code.toUpperCase() === code);
        router.push(existing ? `/group/${existing.id}` : "/dashboard");
      }
    };
    void join();
  }, [groupCode, joinGroup, refetchGroups, router, user, userLoading]);

  return { error, joining: userLoading || (!!user && !error) };
}
