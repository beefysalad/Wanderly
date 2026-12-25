import { toast } from "sonner";
import { useRemoveTripCover, useSetTripCover } from "@/src/hooks/useTrips";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import type { Group, Trip } from "@/src/shared/types";
import { ConfirmSheet } from "../../../shared/Kit/ConfirmSheet";
import { CoverSheet } from "../../../shared/Kit/CoverSheet";
import { tripPicture } from "../../../shared/tripScheme";
import type { TripActions } from "../useTripActions";

/** Picks a cover photo for the trip, and asks before removing the one it has. */
export function TripCoverSheet({ trip, group, actions }: { trip: Trip; group: Group; actions: TripActions }) {
  const setCover = useSetTripCover(group.id, trip.id);
  const removeCover = useRemoveTripCover(group.id, trip.id);
  const { colorScheme, coverImage } = tripPicture(trip, group);

  const remove = async () => {
    try {
      await removeCover.mutateAsync();
      actions.closeSheet();
    } catch (error) {
      toast.error(apiErrorMessage(error, "Failed to remove the cover photo"));
    }
  };

  return (
    <>
      <CoverSheet
        name={trip.name}
        scheme={colorScheme}
        cover={coverImage}
        open={actions.sheet === "cover"}
        saving={setCover.isPending}
        onClose={actions.closeSheet}
        onSave={setCover.mutateAsync}
        onRemove={() => actions.openSheet("remove-cover")}
      />
      <ConfirmSheet
        open={actions.sheet === "remove-cover"}
        title='Remove the cover photo?'
        body='The trip goes back to its landscape.'
        confirmLabel='Remove photo'
        busyLabel='Removing…'
        busy={removeCover.isPending}
        onConfirm={remove}
        onClose={actions.closeSheet}
      />
    </>
  );
}
