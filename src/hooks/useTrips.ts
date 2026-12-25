import { useMutation, useQueryClient } from "@tanstack/react-query";
import { patchTripInCache } from "@/src/app/components/pages/Trip/tripCache";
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

/** Shows a saved trip straight away, then refetches the lists (dashboard, calendar), which carry trips too. */
function useTripSaved(groupId: string, tripId: string) {
  const queryClient = useQueryClient();
  return (data: TripResponse) => {
    patchTripInCache(queryClient, groupId, tripId, () => data.trip);
    queryClient.invalidateQueries({ queryKey: queryKeys.groups.all });
  };
}

/**
 * Mutation hook to edit a trip (name, dates, location, stage)
 */
export function useUpdateTrip(groupId: string, tripId: string) {
  return useMutation<TripResponse, Error, UpdateTripRequest>({
    mutationFn: async (data) => {
      const response = await api.patch<TripResponse>(`/groups/${groupId}/trips/${tripId}`, data);
      return response.data;
    },
    onSuccess: useTripSaved(groupId, tripId),
  });
}

/**
 * Mutation hook to set a trip's cover photo (any member)
 */
export function useSetTripCover(groupId: string, tripId: string) {
  return useMutation<TripResponse, Error, File>({
    mutationFn: async (file) => {
      const formData = new FormData();
      formData.append("file", file);
      const response = await api.put<TripResponse>(`/trips/${tripId}/cover`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data;
    },
    onSuccess: useTripSaved(groupId, tripId),
  });
}

/**
 * Mutation hook to remove a trip's cover photo (any member)
 */
export function useRemoveTripCover(groupId: string, tripId: string) {
  return useMutation<TripResponse, Error, void>({
    mutationFn: async () => {
      const response = await api.delete<TripResponse>(`/trips/${tripId}/cover`);
      return response.data;
    },
    onSuccess: useTripSaved(groupId, tripId),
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
