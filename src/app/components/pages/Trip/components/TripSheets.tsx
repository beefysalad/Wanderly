import { Calendar, Camera, ImageIcon, Lock, LockOpen, Pencil, RotateCcw, Trash2, X } from "lucide-react";
import type { Group, Trip } from "@/src/shared/types";
import { BottomSheet } from "../../../shared/Kit/BottomSheet";
import { ConfirmSheet } from "../../../shared/Kit/ConfirmSheet";
import { SheetItem } from "../../../shared/Kit/SheetItem";
import { hasDates } from "../../../shared/tripDates";
import { tripStage } from "../../../shared/tripStage";
import { ItineraryImageSheet } from "../poster/ItineraryImageSheet";
import type { ItineraryImage } from "../poster/useItineraryImage";
import type { TripActions } from "../useTripActions";
import { StageSheets } from "./StageSheets";
import { TripCoverSheet } from "./TripCoverSheet";

interface TripSheetsProps {
  trip: Trip;
  group: Group;
  currentUserId?: string;
  editHref: string;
  /** The trip's creator, or the group owner once the creator's account is deleted. */
  canDelete: boolean;
  actions: TripActions;
  image: ItineraryImage;
}

/** The trip's actions, and the questions before the ones that matter. At most one sheet is open. */
export function TripSheets({ trip, group, currentUserId, editHref, canDelete, actions, image }: TripSheetsProps) {
  const { sheet, openSheet, closeSheet, isExporting, exportCalendar } = actions;
  const stage = tripStage(trip, new Date());

  return (
    <>
      <BottomSheet open={sheet === "menu"} onClose={closeSheet} label='Trip actions' anchor='trip-menu'>
        <h2>{trip.name}</h2>
        <SheetItem icon={Pencil} href={editHref} onClick={closeSheet}>
          Edit trip
        </SheetItem>
        <SheetItem icon={Camera} onClick={() => openSheet("cover")}>
          {trip.coverImage ? "Change cover photo" : "Add a cover photo"}
        </SheetItem>
        {stage === "deciding" && hasDates(trip) ? (
          <SheetItem icon={Lock} onClick={() => openSheet("lock")}>
            Lock it in
          </SheetItem>
        ) : null}
        {stage === "locked" ? (
          <SheetItem icon={LockOpen} disabled={actions.isChangingStage} onClick={actions.reopen}>
            Open it up again
          </SheetItem>
        ) : null}
        {stage === "cancelled" ? (
          <SheetItem icon={RotateCcw} disabled={actions.isChangingStage} onClick={actions.bringBack}>
            Bring it back
          </SheetItem>
        ) : null}
        {hasDates(trip) ? (
          <>
            <SheetItem
              icon={ImageIcon}
              disabled={image.busy}
              onClick={() => {
                closeSheet();
                void image.make();
              }}
            >
              Save itinerary as an image
            </SheetItem>
            <SheetItem icon={Calendar} disabled={isExporting} onClick={exportCalendar}>
              Add to my calendar
            </SheetItem>
          </>
        ) : null}
        {stage !== "cancelled" ? (
          <SheetItem icon={X} bad onClick={() => openSheet("cancel")}>
            Cancel trip
          </SheetItem>
        ) : null}
        {canDelete ? (
          <SheetItem icon={Trash2} bad onClick={() => openSheet("delete")}>
            Delete trip
          </SheetItem>
        ) : null}
      </BottomSheet>
      <StageSheets trip={trip} group={group} currentUserId={currentUserId} actions={actions} />
      <TripCoverSheet trip={trip} group={group} actions={actions} />
      <ItineraryImageSheet image={image} />
      <ConfirmSheet
        open={sheet === "delete"}
        title='Delete this trip?'
        body="Its plans and expenses go with it, for everyone in the group. It can't be undone."
        confirmLabel='Delete trip'
        busy={actions.isDeleting}
        onConfirm={actions.deleteTrip}
        onClose={closeSheet}
      />
    </>
  );
}
