import { useMutation, useQueryClient } from "@tanstack/react-query";
import { patchTripInCache } from "@/src/app/components/pages/Trip/tripCache";
import api from "@/src/lib/axios";
import { cachedGroup } from "@/src/lib/realtime/cache";
import type { Trip, TripAnswer, TripAnswerValue } from "@/src/shared/types";
import { queryKeys } from "./queryKeys";
import { sharedSavedValues } from "./savedValues";

/** The trip with one person's answer put in, or taken out when there is none. */
export function withAnswer(trip: Trip, userId: string, answer: TripAnswer | undefined): Trip {
  const others = (trip.answers ?? []).filter((candidate) => candidate.userId !== userId);
  return { ...trip, answers: answer ? [...others, answer] : others };
}

/** Says whether you're coming. It shows at once and goes back if saving fails. */
export function useTripAnswer(groupId: string, tripId: string, me: { id?: string; name: string; imageUrl?: string }) {
  const queryClient = useQueryClient();
  const mutationKey = ["trip-answer", tripId];
  const saved = sharedSavedValues<TripAnswer | undefined>(queryClient, "trip-answer");

  return useMutation({
    mutationKey,
    // One at a time, so quick changes of mind are saved in order.
    scope: { id: mutationKey.join(":") },
    mutationFn: async (answer: TripAnswerValue) => {
      await api.put(`/trips/${tripId}/answer`, { answer });
    },
    onMutate: async (answer) => {
      const userId = me.id;
      if (!userId) return undefined;
      const previous = cachedGroup(queryClient, groupId)
        ?.trips?.find(({ id }) => id === tripId)
        ?.answers?.find((candidate) => candidate.userId === userId);
      const key = `${tripId}:${userId}`;
      saved.begin(key, previous);
      await queryClient.cancelQueries({ queryKey: queryKeys.groups.detail(groupId) });
      const next: TripAnswer = { userId, name: me.name, imageUrl: me.imageUrl, answer };
      patchTripInCache(queryClient, groupId, tripId, (trip) => withAnswer(trip, userId, next));
      return { userId, key, next };
    },
    onSuccess: (_data, _answer, context) => {
      if (context) saved.save(context.key, context.next);
    },
    onError: (_error, _answer, context) => {
      const last = context && saved.fail(context.key);
      if (last) patchTripInCache(queryClient, groupId, tripId, (trip) => withAnswer(trip, context.userId, last.value));
    },
    onSettled: () => {
      // A refetch in between two quick changes would briefly show the older one.
      if (queryClient.isMutating({ mutationKey }) === 1) {
        void queryClient.invalidateQueries({ queryKey: queryKeys.groups.all });
      }
    },
  });
}
