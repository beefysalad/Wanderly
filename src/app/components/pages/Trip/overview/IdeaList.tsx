"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { useDeleteIdea, useTripIdeas, useVoteIdea } from "@/src/hooks/useTripIdeas";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import type { Group, Trip, TripIdea } from "@/src/shared/types";
import { ConfirmSheet } from "../../../shared/Kit/ConfirmSheet";
import { StateMessage } from "../../../shared/StateMessage";
import { blockingQuery } from "../../../shared/StateMessage/loadError";
import { hasDates } from "../../../shared/tripDates";
import { useFlip } from "../useFlip";
import { AddIdea } from "./AddIdea";
import type { Me } from "./AnswerPicker";
import { IdeaRow } from "./IdeaRow";
import { PickDaySheet } from "./PickDaySheet";

interface IdeaListProps {
  trip: Trip;
  group: Group;
  title: string;
  /** Leaves out the ideas that are already on the plan. */
  openOnly?: boolean;
  /** Left out for a guest: no adding, voting, planning or deleting. */
  me?: Me;
}

/** What people want to do, most wanted first. */
export function IdeaList({ trip, group, title, openOnly = false, me }: IdeaListProps) {
  const ideasQuery = useTripIdeas(trip.id, me ? "member" : "guest");
  const vote = useVoteIdea(trip.id);
  const removeIdea = useDeleteIdea(trip.id);
  // The idea stays when its sheet closes, so the text doesn't vanish while the sheet slides away.
  const [picked, setPicked] = useState<TripIdea | null>(null);
  const [sheet, setSheet] = useState<"plan" | "delete" | null>(null);
  const list = useRef<HTMLUListElement>(null);

  const ideas = (ideasQuery.data?.ideas ?? []).filter((idea) => !openOnly || !idea.activity);
  const failed = blockingQuery(ideasQuery);
  const dated = hasDates(trip);
  const ownerId = group.createdByEmail ? group.memberIds?.[group.createdByEmail] : undefined;
  const isMe = (userId?: string) => !!me?.id && userId === me.id;

  useFlip(list, ideas.map(({ id }) => id).join());

  const show = (idea: TripIdea, next: "plan" | "delete") => {
    setPicked(idea);
    setSheet(next);
  };

  const remove = async () => {
    if (!picked) return;
    try {
      await removeIdea.mutateAsync(picked.id);
    } catch (error) {
      toast.error(apiErrorMessage(error, "Couldn't delete that idea. Please try again."));
    }
    setSheet(null);
  };

  const content = () => {
    if (ideasQuery.isLoading) {
      return (
        <div className='sk'>
          <i className='b' />
          <i className='b' />
        </div>
      );
    }
    if (failed) {
      return <StateMessage variant='error' query={failed} what='the ideas' signInHref={me ? undefined : "/guest/join"} />;
    }
    if (ideas.length === 0) return <p className='free'>{me ? "No ideas yet. Add the first one." : "No ideas yet."}</p>;
    return (
      <ul className='ideas' ref={list}>
        {ideas.map((idea) => (
          <IdeaRow
            key={idea.id}
            idea={idea}
            isMine={isMe(idea.createdById)}
            planHref={
              idea.activity &&
              `${me ? "" : "/guest"}/group/${group.id}/trip/${trip.id}/activities/${idea.activity.id}`
            }
            onPlan={me && dated ? () => show(idea, "plan") : undefined}
            onVote={
              me &&
              (() =>
                vote.mutate(
                  { ideaId: idea.id, voted: !idea.voted },
                  { onError: (error) => toast.error(apiErrorMessage(error, "Couldn't save your vote. Please try again.")) },
                ))
            }
            onDelete={isMe(idea.createdById) || isMe(ownerId) ? () => show(idea, "delete") : undefined}
          />
        ))}
      </ul>
    );
  };

  return (
    <section className='sec'>
      <h2>{title}</h2>
      {content()}
      {me && !failed ? <AddIdea tripId={trip.id} /> : null}
      {me && !dated && ideas.length > 0 ? <p className='mute'>Set the dates to put ideas on a day.</p> : null}
      {dated ? <PickDaySheet trip={trip} idea={picked} open={sheet === "plan"} onClose={() => setSheet(null)} /> : null}
      <ConfirmSheet
        open={sheet === "delete"}
        title='Delete this idea?'
        body={`"${picked?.title ?? ""}" and its votes go away.${picked?.activity ? " It stays on the plan." : ""}`}
        confirmLabel='Delete idea'
        busy={removeIdea.isPending}
        onConfirm={remove}
        onClose={() => setSheet(null)}
      />
    </section>
  );
}
