import { Calendar, Check, ImageIcon, Pencil, Trash2 } from "lucide-react";
import { TRIP_STATUSES, getTripStatus } from "@/src/lib/utils/tripStatus";
import type { Trip } from "@/src/shared/types";
import { StatusPill } from "../../../shared/Cards/StatusPill";
import { BottomSheet } from "../../../shared/Kit/BottomSheet";
import { ConfirmSheet } from "../../../shared/Kit/ConfirmSheet";
import { SheetItem } from "../../../shared/Kit/SheetItem";
import type { TripActions } from "../useTripActions";

interface TripSheetsProps {
  trip: Trip;
  editHref: string;
  /** The trip's creator, or the group owner once the creator's account is deleted. */
  canDelete: boolean;
  actions: TripActions;
}

/** The trip's actions, its status, and the question before deleting it. At most one sheet is open. */
export function TripSheets({ trip, editHref, canDelete, actions }: TripSheetsProps) {
  const { sheet, openSheet, closeSheet, isExporting, exportSchedule } = actions;
  const status = getTripStatus(trip.status).key;

  return (
    <>
      <BottomSheet open={sheet === "menu"} onClose={closeSheet} label='Trip actions' anchor='trip-menu'>
        <h2>{trip.name}</h2>
        <SheetItem icon={Pencil} href={editHref} onClick={closeSheet}>
          Edit trip
        </SheetItem>
        <SheetItem icon={ImageIcon} disabled={isExporting} onClick={() => exportSchedule("png")}>
          Save itinerary as an image
        </SheetItem>
        <SheetItem icon={Calendar} disabled={isExporting} onClick={() => exportSchedule("ics")}>
          Add to my calendar
        </SheetItem>
        {canDelete ? (
          <SheetItem icon={Trash2} bad onClick={() => openSheet("delete")}>
            Delete trip
          </SheetItem>
        ) : null}
      </BottomSheet>
      <BottomSheet open={sheet === "status"} onClose={closeSheet} label='Trip status' anchor='trip-status'>
        <h2>Trip status</h2>
        {TRIP_STATUSES.map((option) => (
          <button
            key={option}
            type='button'
            className='mi'
            aria-pressed={option === status}
            onClick={() => actions.changeStatus(option)}
          >
            <StatusPill status={option} />
            <span />
            {option === status ? <Check className='ic' /> : null}
          </button>
        ))}
      </BottomSheet>
      <ConfirmSheet
        open={sheet === "delete"}
        title='Delete this trip?'
        body="Its plans, expenses and budget go with it, for everyone in the group. It can't be undone."
        confirmLabel='Delete trip'
        busy={actions.isDeleting}
        onConfirm={actions.deleteTrip}
        onClose={closeSheet}
      />
    </>
  );
}
