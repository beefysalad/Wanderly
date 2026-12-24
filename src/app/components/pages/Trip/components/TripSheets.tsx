import { Calendar, Check, ImageIcon, Pencil, Trash2 } from "lucide-react";
import { TRIP_STATUSES, getTripStatus } from "@/src/lib/utils/tripStatus";
import type { Trip } from "@/src/shared/types";
import { StatusPill } from "../../../shared/Cards/StatusPill";
import { BottomSheet } from "../../../shared/Kit/BottomSheet";
import { ConfirmSheet } from "../../../shared/Kit/ConfirmSheet";
import { SheetItem } from "../../../shared/Kit/SheetItem";
import { hasDates } from "../../../shared/tripDates";
import { ItineraryImageSheet } from "../poster/ItineraryImageSheet";
import type { ItineraryImage } from "../poster/useItineraryImage";
import type { TripActions } from "../useTripActions";

interface TripSheetsProps {
  trip: Trip;
  editHref: string;
  /** The trip's creator, or the group owner once the creator's account is deleted. */
  canDelete: boolean;
  actions: TripActions;
  image: ItineraryImage;
}

/** The trip's actions, its status, and the question before deleting it. At most one sheet is open. */
export function TripSheets({ trip, editHref, canDelete, actions, image }: TripSheetsProps) {
  const { sheet, openSheet, closeSheet, isExporting, exportCalendar } = actions;
  const status = getTripStatus(trip.status).key;

  return (
    <>
      <BottomSheet open={sheet === "menu"} onClose={closeSheet} label='Trip actions' anchor='trip-menu'>
        <h2>{trip.name}</h2>
        <SheetItem icon={Pencil} href={editHref} onClick={closeSheet}>
          Edit trip
        </SheetItem>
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
