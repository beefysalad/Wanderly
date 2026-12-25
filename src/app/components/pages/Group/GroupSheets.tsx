import { ImageIcon, LogOut, Pencil, Trash2 } from "lucide-react";
import type { Group } from "@/src/shared/types";
import { BottomSheet } from "../../shared/Kit/BottomSheet";
import { ConfirmSheet } from "../../shared/Kit/ConfirmSheet";
import { CoverSheet } from "../../shared/Kit/CoverSheet";
import { SheetItem } from "../../shared/Kit/SheetItem";
import EditGroupModal from "../../shared/Modal/EditGroupModal";
import type { GroupActions } from "./useGroupActions";

/** The group's actions: a cover photo for every member, edit and delete for the owner, leave for everyone else. At most one sheet is open. */
export function GroupSheets({ group, isOwner, actions }: { group: Group; isOwner: boolean; actions: GroupActions }) {
  const { modal, openModal, closeModal, saveCover, removeCover, leave, remove } = actions;
  const { isSavingCover, isRemovingCover, isLeaving, isDeleting } = actions;

  return (
    <>
      <BottomSheet open={modal === "menu"} onClose={closeModal} label='Group actions' anchor='group-menu'>
        <h2>{group.name}</h2>
        <SheetItem icon={ImageIcon} onClick={() => openModal("cover")}>
          {group.coverImage ? "Change cover photo" : "Add a cover photo"}
        </SheetItem>
        {isOwner ? (
          <>
            <SheetItem icon={Pencil} onClick={() => openModal("edit")}>
              Edit name and vibe
            </SheetItem>
            <SheetItem icon={Trash2} bad onClick={() => openModal("delete")}>
              Delete group
            </SheetItem>
          </>
        ) : (
          <SheetItem icon={LogOut} bad onClick={() => openModal("leave")}>
            Leave group
          </SheetItem>
        )}
      </BottomSheet>
      <CoverSheet
        name={group.name}
        scheme={group.colorScheme}
        cover={group.coverImage}
        open={modal === "cover"}
        saving={isSavingCover}
        onClose={closeModal}
        onSave={saveCover}
        onRemove={() => openModal("remove-cover")}
      />
      <ConfirmSheet
        open={modal === "remove-cover"}
        title='Remove the cover photo?'
        body='The group goes back to its landscape.'
        confirmLabel='Remove photo'
        busyLabel='Removing…'
        busy={isRemovingCover}
        onConfirm={removeCover}
        onClose={closeModal}
      />
      <EditGroupModal group={group} open={modal === "edit"} onClose={closeModal} />
      <ConfirmSheet
        open={modal === "leave"}
        title='Leave this group?'
        body={`You'll lose access to every trip and expense in ${group.name}.`}
        confirmLabel='Leave group'
        busyLabel='Leaving…'
        cancelLabel='Stay'
        busy={isLeaving}
        onConfirm={leave}
        onClose={closeModal}
      />
      <ConfirmSheet
        open={modal === "delete"}
        title='Delete this group?'
        body={`This removes ${group.name}, with its trips, plans and expenses, for everyone. It can't be undone.`}
        confirmLabel='Delete group'
        busy={isDeleting}
        onConfirm={remove}
        onClose={closeModal}
      />
    </>
  );
}
