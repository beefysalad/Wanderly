import { useEffect, useState } from "react";
import { toast } from "sonner";
import api from "@/src/lib/axios";
import { logger } from "@/src/lib/logger";
import type { AdminUserSummary } from "@/src/shared/types";

/** Loads the admin user list/stats and deletes a user. Ask first (`DeleteUserSheet`). */
export function useAdminUsers() {
  const [users, setUsers] = useState<AdminUserSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [stats, setStats] = useState({ total: 0, newToday: 0 });

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await api.get("/admin/users");
        setUsers(response.data.users);
        if (response.data.stats) setStats(response.data.stats);
      } catch (error) {
        logger.error("Failed to fetch users", { error });
        toast.error("Failed to load users");
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const handleDeleteUser = async (userId: string) => {
    setDeletingId(userId);
    try {
      await api.delete(`/admin/users/${userId}`);
      toast.success("User deleted successfully");
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      setStats((prev) => ({ ...prev, total: prev.total - 1 }));
    } catch (error) {
      logger.error("Failed to delete user", { error });
      toast.error("Failed to delete user");
    } finally {
      setDeletingId(null);
    }
  };

  return { users, loading, deletingId, stats, handleDeleteUser };
}
