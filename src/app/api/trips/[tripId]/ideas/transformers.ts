import type { TripIdea } from "@/src/shared/types";
import { FORMER_MEMBER, personName } from "../../../groups/transformers";
import type { IdeaRow } from "./repository";

/** The most wanted ideas first, then the oldest. Names only, never an email: guests read this too. */
export function transformIdeas(rows: IdeaRow[], viewerId: string | null): TripIdea[] {
  return [...rows]
    .sort((a, b) => b.votes.length - a.votes.length || a.createdAt.getTime() - b.createdAt.getTime())
    .map((row) => ({
      id: row.id,
      title: row.title,
      by: personName(row.creator) || row.tempName || FORMER_MEMBER,
      createdById: row.createdById ?? undefined,
      votes: row.votes.length,
      voted: viewerId !== null && row.votes.some(({ userId }) => userId === viewerId),
      activity: row.activity ? { id: row.activity.id, date: row.activity.date.toISOString() } : undefined,
      createdAt: row.createdAt.toISOString(),
    }));
}
