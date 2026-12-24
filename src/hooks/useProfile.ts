import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { UpdatePasswordBody, UpdateProfileBody } from "@/src/app/api/profile/schemas";
import api from "@/src/lib/axios";
import { queryKeys } from "./queryKeys";

interface ProfileResponse {
  message: string;
  user: {
    id: string;
    name: string;
    email: string;
    imageUrl?: string;
    bio?: string;
    travelStyle?: string;
  };
}

/**
 * Mutation hook to update the user's profile, onboarding answers or last seen "What's new"
 */
export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation<ProfileResponse, Error, UpdateProfileBody>({
    mutationFn: async (data) => {
      const response = await api.patch<ProfileResponse>("/profile", data);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate user-related queries to refetch updated data
      queryClient.invalidateQueries({ queryKey: queryKeys.currentUser });
      // Also invalidate groups since user name might be displayed there
      queryClient.invalidateQueries({ queryKey: queryKeys.groups.all });
    },
  });
}

/**
 * Mutation hook to update user password
 */
export function useUpdatePassword() {
  return useMutation<void, Error, UpdatePasswordBody>({
    mutationFn: async (data) => {
      await api.patch("/profile/password", data);
    },
  });
}

/**
 * Query hook to fetch the current user's database record
 */
export function useCurrentUserDB() {
  return useQuery({
    queryKey: queryKeys.currentUser,
    queryFn: async () => {
      const response = await api.get("/profile");
      return response.data.user;
    },
  });
}
