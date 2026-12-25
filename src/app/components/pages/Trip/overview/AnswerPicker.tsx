"use client";

import { toast } from "sonner";
import { useTripAnswer } from "@/src/hooks/useTripAnswer";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import type { Trip, TripAnswerValue } from "@/src/shared/types";

export interface Me {
  id?: string;
  name: string;
  imageUrl?: string;
}

const CHOICES: { value: TripAnswerValue; label: string }[] = [
  { value: "going", label: "Going" },
  { value: "maybe", label: "Maybe" },
  { value: "no", label: "Can't" },
];

/** Your own answer, which can be changed until the trip is over. */
export function AnswerPicker({ trip, me }: { trip: Trip; me: Me }) {
  const { mutate } = useTripAnswer(trip.groupId, trip.id, me);
  const mine = me.id ? trip.answers?.find(({ userId }) => userId === me.id)?.answer : undefined;

  const choose = (answer: TripAnswerValue) => {
    if (answer === mine) return;
    mutate(answer, {
      onError: (error) => toast.error(apiErrorMessage(error, "Couldn't save your answer. Please try again.")),
    });
  };

  return (
    <div className='seg' role='group' aria-label='Are you going?'>
      {CHOICES.map(({ value, label }) => (
        <button key={value} type='button' data-answer={value} aria-pressed={mine === value} onClick={() => choose(value)}>
          {label}
        </button>
      ))}
    </div>
  );
}
