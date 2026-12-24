import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/src/lib/axios";
import type { Trip, Group, StoredStatus } from "@/src/shared/types";
import { queryKeys } from "./queryKeys";

interface TripResponse {
  trip: Trip;
}

interface CreateTripRequest {
  tripName: string;
  /** Both dates, or `null` for both while they are undecided. */
  startDate: string | null;
  endDate: string | null;
  location?: string;
}

/** Only the fields being changed; `null` clears a place or both dates. */
export interface UpdateTripRequest {
  name?: string;
  startDate?: string | null;
  endDate?: string | null;
  location?: string | null;
  status?: StoredStatus;
}

/**
 * Mutation hook to create a new trip for a group
 */
export function useCreateTrip(groupId: string) {
  const queryClient = useQueryClient();

  return useMutation<TripResponse, Error, CreateTripRequest>({
    mutationFn: async (data) => {
      const response = await api.post<TripResponse>(
        `/groups/${groupId}/trips`,
        data
      );
      return response.data;
    },
    onSuccess: async (data) => {
      // Optimistically update the group cache with the new trip
      queryClient.setQueryData<{ group: Group }>(queryKeys.groups.detail(groupId), (old) => {
        if (!old) return old;
        return {
          group: {
            ...old.group,
            trips: [...(old.group.trips || []), data.trip],
          },
        };
      });

      // Also invalidate to ensure fresh data
      await queryClient.refetchQueries({ queryKey: queryKeys.groups.detail(groupId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.groups.all });
      // The other members get their toast from the live update
    },
  });
}

/**
 * Mutation hook to edit a trip (name, dates, location, status)
 */
export function useUpdateTrip(groupId: string, tripId: string) {
  const queryClient = useQueryClient();

  return useMutation<TripResponse, Error, UpdateTripRequest>({
    mutationFn: async (data) => {
      const response = await api.patch<TripResponse>(`/groups/${groupId}/trips/${tripId}`, data);
      return response.data;
    },
    onSuccess: (data) => {
      // Swap in the saved trip so the trip page shows it straight away, then refetch the group
      // detail and the groups list (dashboard, calendar), which both carry trip dates.
      queryClient.setQueryData<{ group: Group }>(queryKeys.groups.detail(groupId), (old) => {
        if (!old) return old;
        return {
          group: {
            ...old.group,
            trips: old.group.trips?.map((trip) => (trip.id === tripId ? data.trip : trip)),
          },
        };
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.groups.all });
    },
  });
}

/**
 * Mutation hook to delete a trip
 */
export function useDeleteTrip(groupId: string, tripId: string) {
  const queryClient = useQueryClient();

  return useMutation<void, Error, void>({
    mutationFn: async () => {
      await api.delete(`/groups/${groupId}/trips/${tripId}`);
    },
    onSuccess: () => {
      // Invalidate group query to refetch without deleted trip
      queryClient.invalidateQueries({ queryKey: queryKeys.groups.detail(groupId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.groups.all });
      // The other members get their toast from the live update
    },
  });
}
