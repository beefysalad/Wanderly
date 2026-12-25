import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/src/lib/axios";
import type { Activity } from "@/src/shared/types";
import { queryKeys } from "./queryKeys";

interface ActivityResponse {
  activity: Activity;
}

interface CreateActivityRequest {
  title: string;
  date: string;
  startTime?: string;
  endTime?: string;
  location?: string;
  notes?: string;
  transportationMode?: string;
  pickupTime?: string;
  pickupLocation?: string;
  dropoffLocation?: string;
}

interface UpdateActivityRequest {
  title?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  location?: string | null;
  notes?: string;
  done?: boolean;
  transportationMode?: string | null;
  pickupTime?: string | null;
  pickupLocation?: string | null;
  dropoffLocation?: string | null;
}

/**
 * Mutation hook to create a new activity for a trip
 */
export function useCreateActivity(tripId: string, groupId: string) {
  const queryClient = useQueryClient();

  return useMutation<ActivityResponse, Error, CreateActivityRequest>({
    mutationFn: async (data) => {
      const response = await api.post<ActivityResponse>(
        `/trips/${tripId}/activities`,
        data,
      );
      return response.data;
    },
    onSuccess: () => {
      // Invalidate group query to refetch with new activity
      queryClient.invalidateQueries({ queryKey: queryKeys.groups.detail(groupId) });
      // The other members get their toast from the live update
    },
  });
}

/**
 * Mutation hook to update an activity
 */
export function useUpdateActivity(tripId: string, groupId: string) {
  const queryClient = useQueryClient();

  return useMutation<
    ActivityResponse,
    Error,
    { activityId: string; updates: UpdateActivityRequest }
  >({
    mutationFn: async ({ activityId, updates }) => {
      const response = await api.patch<ActivityResponse>(
        `/trips/${tripId}/activities/${activityId}`,
        updates,
      );
      return response.data;
    },
    onSuccess: () => {
      // Invalidate group query to refetch with updated activity
      queryClient.invalidateQueries({ queryKey: queryKeys.groups.detail(groupId) });
      // An idea on the plan shows its day, and opens again once its activity is gone
      queryClient.invalidateQueries({ queryKey: queryKeys.ideas.trip(tripId) });
      // The other members get their toast from the live update
    },
  });
}

/**
 * Mutation hook to delete an activity
 */
export function useDeleteActivity(tripId: string, groupId: string) {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: async (activityId) => {
      await api.delete(`/trips/${tripId}/activities/${activityId}`);
    },
    onSuccess: () => {
      // Invalidate group query to refetch without deleted activity
      queryClient.invalidateQueries({ queryKey: queryKeys.groups.detail(groupId) });
      // An idea on the plan shows its day, and opens again once its activity is gone
      queryClient.invalidateQueries({ queryKey: queryKeys.ideas.trip(tripId) });
      // The other members get their toast from the live update
    },
  });
}
