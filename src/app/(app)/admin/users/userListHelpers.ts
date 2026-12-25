import { format } from "date-fns";
import type { AdminUserSummary } from "@/src/shared/types";

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

/** Whether they logged in within the last day. People who stay signed in don't log in again. */
export function loggedInToday(lastLoginAt: string | null, now: Date = new Date()): boolean {
  return !!lastLoginAt && now.getTime() - new Date(lastLoginAt).getTime() < ONE_DAY_MS;
}

/** Users whose name or email contains `query`, case-insensitively. */
export function filterUsers(users: AdminUserSummary[], query: string): AdminUserSummary[] {
  const q = query.toLowerCase();
  return users.filter((user) => user.name.toLowerCase().includes(q) || user.email.toLowerCase().includes(q));
}

const plural = (count: number, noun: string) => `${count} ${noun}${count === 1 ? "" : "s"}`;

/** "3 trips, 1 group, joined Mar 2, 2026, last login Dec 3" for the detailed list. */
export function userLine(user: AdminUserSummary, now: Date): string {
  const { lastLoginAt } = user;
  const login = loggedInToday(lastLoginAt, now)
    ? "logged in today"
    : lastLoginAt
      ? `last login ${format(new Date(lastLoginAt), "MMM d")}`
      : "never logged in";
  const joined = `joined ${format(new Date(user.createdAt), "MMM d, yyyy")}`;
  return [plural(user.stats.trips, "trip"), plural(user.stats.groups, "group"), joined, login].join(", ");
}
