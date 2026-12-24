import { format } from "date-fns";
import type { AdminUserSummary } from "@/src/shared/types";

export type UserStatus = "online" | "active" | "offline";

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

/** "online" within the last 15 minutes, "active" within the last day, "offline" otherwise (or never). */
export function getUserStatus(lastLoginAt: string | null, now: Date = new Date()): UserStatus {
  if (!lastLoginAt) return "offline";

  const diff = now.getTime() - new Date(lastLoginAt).getTime();
  if (diff < FIFTEEN_MINUTES_MS) return "online";
  if (diff < ONE_DAY_MS) return "active";
  return "offline";
}

/** Users whose name or email contains `query`, case-insensitively. */
export function filterUsers(users: AdminUserSummary[], query: string): AdminUserSummary[] {
  const q = query.toLowerCase();
  return users.filter((user) => user.name.toLowerCase().includes(q) || user.email.toLowerCase().includes(q));
}

const plural = (count: number, noun: string) => `${count} ${noun}${count === 1 ? "" : "s"}`;

const LAST_SEEN: Record<UserStatus, string | null> = { online: "here now", active: "here today", offline: null };

/** "3 trips, 1 group, joined Mar 2, 2026, last seen Dec 3" for the detailed list. */
export function userLine(user: AdminUserSummary, now: Date): string {
  const recent = LAST_SEEN[getUserStatus(user.lastLoginAt, now)];
  const seen = recent ?? (user.lastLoginAt ? `last seen ${format(new Date(user.lastLoginAt), "MMM d")}` : "never signed in");
  const joined = `joined ${format(new Date(user.createdAt), "MMM d, yyyy")}`;
  return [plural(user.stats.trips, "trip"), plural(user.stats.groups, "group"), joined, seen].join(", ");
}
