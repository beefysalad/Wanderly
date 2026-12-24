import { useQuery } from "@tanstack/react-query";
import api from "@/src/lib/axios";
import { queryKeys } from "./queryKeys";

/** How many people have signed up, shown on the landing page. */
export function useUserCount() {
  return useQuery({
    queryKey: queryKeys.userCount,
    queryFn: async () => (await api.get<{ count: number }>("/stats/user-count")).data.count,
  });
}
