import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { useDeleteGroup, useLeaveGroup } from "@/src/hooks/useGroups";
import { useNavigationLoading } from "@/src/hooks/useNavigationLoading";
import { logger } from "@/src/lib/logger";
import { copyToClipboard } from "@/src/lib/utils/clipboard";
import type { Group } from "@/src/shared/types";

type GroupModal = "edit" | "leave" | "delete";

/** Everything the group page can do to its group, and which dialog is open. */
export function useGroupActions(group: Group | null) {
  const router = useRouter();
  const [modal, setModal] = useState<GroupModal | null>(null);
  const leaveGroup = useLeaveGroup();
  const deleteGroup = useDeleteGroup();
  const { isNavigating, withNavigation } = useNavigationLoading();

  const closeModal = () => setModal(null);

  const copyCode = async () => {
    if (!group) return;
    if (await copyToClipboard(group.code)) toast.success("Group code copied to clipboard!");
    else toast.error("Failed to copy group code");
  };

  const copyInviteLink = async () => {
    if (!group) return;
    const link = `${window.location.origin}/invite/${group.code}`;
    if (await copyToClipboard(link)) {
      toast.success("Invite link copied!", { description: "Send it to your friend to join the group." });
    } else {
      toast.error("Failed to copy invite link");
    }
  };

  /** Runs an action that ends the user's access to the group, then goes back to the list. */
  const exitGroup = async (action: (groupId: string) => Promise<void>, failure: string) => {
    if (!group) return;
    try {
      await withNavigation(async () => {
        await action(group.id);
        closeModal();
        router.push("/groups");
      });
    } catch (error) {
      logger.error(failure, error);
    }
  };

  return {
    modal,
    openModal: setModal,
    closeModal,
    copyCode,
    copyInviteLink,
    leave: () => exitGroup(leaveGroup.mutateAsync, "Failed to leave group"),
    remove: () => exitGroup(deleteGroup.mutateAsync, "Failed to delete group"),
    isLeaving: leaveGroup.isPending,
    isDeleting: deleteGroup.isPending,
    isNavigating,
  };
}

export type GroupActions = ReturnType<typeof useGroupActions>;
