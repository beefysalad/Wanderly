import type { Group } from "@/src/shared/types";
import ConfirmDeleteModal from "../../shared/Modal/ConfirmDeleteModal";
import EditGroupModal from "../../shared/Modal/EditGroupModal";
import type { GroupActions } from "./useGroupActions";

/** The edit, leave and delete dialogs behind the group menu; at most one is open. */
export function GroupModals({ group, actions }: { group: Group; actions: GroupActions }) {
  const { modal, closeModal, leave, remove, isLeaving, isDeleting } = actions;

  return (
    <>
      {modal === "edit" ? <EditGroupModal group={group} onClose={closeModal} /> : null}

      {modal === "leave" ? (
        <ConfirmDeleteModal
          title='Leave Group'
          message={`Are you sure you want to leave "${group.name}"? You will lose access to all trips and expenses in this group.`}
          onConfirm={leave}
          onCancel={closeModal}
          isDeleting={isLeaving}
          confirmText='Leave Group'
          cancelText='Cancel'
        />
      ) : null}

      {modal === "delete" ? (
        <ConfirmDeleteModal
          title='Delete Group'
          message={`Are you sure you want to delete "${group.name}"? This will permanently delete the group, all trips, activities, and expenses. This action cannot be undone.`}
          onConfirm={remove}
          onCancel={closeModal}
          isDeleting={isDeleting}
          confirmText='Delete Group'
          cancelText='Cancel'
        />
      ) : null}
    </>
  );
}
