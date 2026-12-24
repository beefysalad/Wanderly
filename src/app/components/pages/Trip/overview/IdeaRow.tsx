import { ChevronUp, Trash2 } from "lucide-react";
import Link from "next/link";
import type { TripIdea } from "@/src/shared/types";

interface IdeaRowProps {
  idea: TripIdea;
  isMine: boolean;
  /** The activity it became, when it is on the plan. */
  planHref?: string;
  /** Left out while it can't be put on a day. */
  onPlan?: () => void;
  /** Left out for a guest, who only sees the count. */
  onVote?: () => void;
  onDelete?: () => void;
}

const dayOf = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });

/** One idea: what, whose, whether it's on the plan, and how many want it. */
export function IdeaRow({ idea, isMine, planHref, onPlan, onVote, onDelete }: IdeaRowProps) {
  return (
    <li className='idea' data-id={idea.id}>
      <div>
        <strong>{idea.title}</strong>
        <small>{isMine ? "Your idea" : `${idea.by}'s idea`}</small>
        {idea.activity && planHref ? (
          <Link className='on' href={planHref}>
            On the plan, {dayOf(idea.activity.date)}
          </Link>
        ) : onPlan ? (
          <button type='button' className='plan' onClick={onPlan}>
            Put it on a day
          </button>
        ) : null}
      </div>
      {onDelete ? (
        <button type='button' className='bin' aria-label={`Delete ${idea.title}`} onClick={onDelete}>
          <Trash2 className='ic' />
        </button>
      ) : null}
      {onVote ? (
        <button
          type='button'
          className='vote'
          aria-pressed={idea.voted}
          aria-label={`Vote for ${idea.title}`}
          onClick={onVote}
        >
          <ChevronUp className='ic' />
          {idea.votes}
        </button>
      ) : (
        <span className='vote'>
          {idea.votes}
          <small>{idea.votes === 1 ? "vote" : "votes"}</small>
        </span>
      )}
    </li>
  );
}
