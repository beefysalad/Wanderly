import type { Group } from "@/src/shared/types";

/** Groups with the newest first, as every list shows them. */
export function newestFirst(groups: Group[]): Group[] {
  return [...groups].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}
