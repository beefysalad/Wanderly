import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { withVote } from "@/src/app/components/pages/Trip/overview/ideaCache";
import api from "@/src/lib/axios";
import type { TripIdea } from "@/src/shared/types";
import { queryKeys } from "./queryKeys";
import { sharedSavedValues } from "./savedValues";
import { useCurrentUser } from "./useCurrentUser";

interface IdeasResponse {
  ideas: TripIdea[];
}

/** A trip's ideas, most wanted first. */
export function useTripIdeas(tripId: string, viewer: "member" | "guest") {
  return useQuery<IdeasResponse, Error>({
    queryKey: queryKeys.ideas.list(tripId, viewer),
    queryFn: async () => (await api.get<IdeasResponse>(`/trips/${tripId}/ideas`)).data,
    enabled: !!tripId,
  });
}

export function useAddIdea(tripId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (title: string) => {
      await api.post(`/trips/${tripId}/ideas`, { title });
    },
    // Awaited, so the button stays busy until the idea is in the list.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.ideas.trip(tripId) }),
  });
}

/** Votes for an idea, or takes the vote back. It shows at once and goes back if saving fails. */
export function useVoteIdea(tripId: string) {
  const queryClient = useQueryClient();
  const { user } = useCurrentUser();
  const mutationKey = ["idea-vote", tripId];
  const listKey = queryKeys.ideas.list(tripId, "member");
  const saved = sharedSavedValues<boolean>(queryClient, "idea-vote");
  const patch = (ideaId: string, voted: boolean) =>
    queryClient.setQueryData<IdeasResponse>(listKey, (old) => old && { ideas: withVote(old.ideas, ideaId, voted) });

  return useMutation({
    mutationKey,
    // One at a time, so tapping twice quickly ends up as the last tap.
    scope: { id: mutationKey.join(":") },
    mutationFn: async ({ ideaId, voted }: { ideaId: string; voted: boolean }) => {
      await api.put(`/trips/${tripId}/ideas/${ideaId}/vote`, { voted });
    },
    onMutate: async ({ ideaId, voted }) => {
      const idea = queryClient.getQueryData<IdeasResponse>(listKey)?.ideas.find(({ id }) => id === ideaId);
      // Per person, as someone else can sign in on this device while a vote is still being saved.
      const key = `${user?.uid}:${ideaId}`;
      saved.begin(key, idea?.voted ?? !voted);
      await queryClient.cancelQueries({ queryKey: queryKeys.ideas.trip(tripId) });
      patch(ideaId, voted);
      return { key };
    },
    onSuccess: (_data, { voted }, { key }) => saved.save(key, voted),
    onError: (_error, { ideaId }, context) => {
      const last = context && saved.fail(context.key);
      if (last) patch(ideaId, last.value);
    },
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey }) === 1) {
        void queryClient.invalidateQueries({ queryKey: queryKeys.ideas.trip(tripId) });
      }
    },
  });
}

/** Turns an idea into an activity on a day ("YYYY-MM-DD"). */
export function usePlanIdea(tripId: string, groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ ideaId, date }: { ideaId: string; date: string }) => {
      await api.post(`/trips/${tripId}/ideas/${ideaId}/plan`, { date });
    },
    // Also after a refusal: someone else may have just planned it.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.ideas.trip(tripId) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.groups.detail(groupId) });
    },
  });
}

export function useDeleteIdea(tripId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (ideaId: string) => {
      await api.delete(`/trips/${tripId}/ideas/${ideaId}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.ideas.trip(tripId) }),
  });
}
