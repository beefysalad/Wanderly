import type { Group, Trip } from "@/src/shared/types";
import { ConfirmSheet } from "../../../shared/Kit/ConfirmSheet";
import { shortRange } from "../../../shared/tripDates";
import { answerGroups } from "../../../shared/tripPeople";
import type { TripActions } from "../useTripActions";

const AND = new Intl.ListFormat("en", { type: "conjunction" });

/** Who hasn't said whether they're coming, as "Carlo and you". */
function waitingNames(trip: Trip, group: Group, currentUserId?: string): string {
  const { waiting } = answerGroups(trip, group);
  const isMe = (email: string) => !!currentUserId && group.memberIds?.[email] === currentUserId;
  const others = waiting.filter(({ key }) => !isMe(key)).map(({ name }) => name);
  return AND.format(others.length < waiting.length ? [...others, "you"] : others);
}

interface StageSheetsProps {
  trip: Trip;
  group: Group;
  currentUserId?: string;
  actions: TripActions;
}

/** The questions before locking a trip in and before cancelling it. */
export function StageSheets({ trip, group, currentUserId, actions }: StageSheetsProps) {
  const waiting = waitingNames(trip, group, currentUserId);

  return (
    <>
      <ConfirmSheet
        open={actions.sheet === "lock"}
        title={`Lock in ${trip.name}?`}
        body={
          `Everyone in ${group.name} will be told it's happening, ${shortRange(trip)}.` +
          (waiting ? ` Still no answer from ${waiting}.` : "")
        }
        confirmLabel='Lock it in'
        busyLabel='Locking in…'
        cancelLabel='Not yet'
        tone='sun'
        busy={actions.isChangingStage}
        onConfirm={actions.lockIn}
        onClose={actions.closeSheet}
      />
      <ConfirmSheet
        open={actions.sheet === "cancel"}
        title={`Cancel ${trip.name}?`}
        body='Its plans and expenses stay here, and anyone in the group can bring it back.'
        confirmLabel='Cancel trip'
        busyLabel='Cancelling…'
        busy={actions.isChangingStage}
        onConfirm={actions.cancelTrip}
        onClose={actions.closeSheet}
      />
    </>
  );
}
