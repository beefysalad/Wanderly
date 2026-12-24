import type { TripIdea } from "@/src/shared/types";

/** The ideas with your vote for one added or taken back, in the order the server gives: most votes, then oldest. */
export function withVote(ideas: TripIdea[], ideaId: string, voted: boolean): TripIdea[] {
  return ideas
    .map((idea) => {
      if (idea.id !== ideaId || idea.voted === voted) return idea;
      return { ...idea, voted, votes: idea.votes + (voted ? 1 : -1) };
    })
    .sort((a, b) => b.votes - a.votes || a.createdAt.localeCompare(b.createdAt));
}
