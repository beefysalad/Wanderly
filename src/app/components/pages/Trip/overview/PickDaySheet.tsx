import { toast } from "sonner";
import { usePlanIdea } from "@/src/hooks/useTripIdeas";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import type { TripIdea } from "@/src/shared/types";
import { BottomSheet } from "../../../shared/Kit/BottomSheet";
import type { Dated } from "../../../shared/tripDates";
import { dateInputValue, dayKey, tripDays } from "../tripView";

interface PickDaySheetProps {
  trip: Dated;
  idea: TripIdea | null;
  open: boolean;
  onClose: () => void;
}

/** Asks which of the trip's days an idea goes on. */
export function PickDaySheet({ trip, idea, open, onClose }: PickDaySheetProps) {
  const planIdea = usePlanIdea(trip.id, trip.groupId);

  const pick = async (date: Date) => {
    if (!idea) return;
    try {
      // The stored day, which west of UTC isn't the local one.
      await planIdea.mutateAsync({ ideaId: idea.id, date: dateInputValue(date.toISOString()) });
      const day = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      toast.success(`${idea.title} is on ${day}`);
    } catch (error) {
      toast.error(apiErrorMessage(error, "Couldn't add that to the plan. Please try again."));
    }
    onClose();
  };

  return (
    <BottomSheet open={open} onClose={onClose} label='Pick a day' busy={planIdea.isPending}>
      <h2>{idea?.title}</h2>
      <p className='lead'>Which day?</p>
      <div className='pickday'>
        {tripDays(new Date(trip.startDate), new Date(trip.endDate)).map((date) => (
          <button
            key={dayKey(date)}
            type='button'
            disabled={planIdea.isPending}
            aria-label={date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
            onClick={() => pick(date)}
          >
            <small>{date.toLocaleDateString("en-US", { weekday: "short" })}</small>
            {date.getDate()}
          </button>
        ))}
      </div>
    </BottomSheet>
  );
}
