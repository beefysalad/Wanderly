import { NotificationType } from "@prisma/client";
import type { Caller } from "@/src/lib/auth/caller";
import { logger } from "@/src/lib/logger";
import { FORMER_MEMBER, personName } from "../../../groups/transformers";
import { notifyGroupMembers } from "../../../notifications/notifyMembers";
import { publishToGroup } from "../../../realtime/publish";
import { withTripLock } from "../../lockTrip";
import { assertTripOpen } from "../../tripClock";
import { findAnswer, saveAnswer } from "./repository";
import type { AnswerBody } from "./schemas";

const NEWS: Record<AnswerBody["answer"], string> = {
  going: "is coming to",
  maybe: "might not make it to",
  no: "can't make it to",
};

/** Saves whether the caller is coming. Once a trip is locked in, the group hears who joins or drops out. */
export async function saveAnswerService(user: Caller, tripId: string, { answer }: AnswerBody) {

  const { trip, previous } = await withTripLock(tripId, user.id, async (tx, trip) => {
    assertTripOpen(trip);
    const previous = await findAnswer(tx, tripId, user.id);
    if (previous !== answer) await saveAnswer(tx, tripId, user.id, answer);
    return { trip, previous };
  });
  if (previous === answer) return;

  publishToGroup({ type: "answer:changed", groupId: trip.groupId, tripId, actorId: user.id });
  logger.info("Trip answer saved", { tripId, userId: user.id, answer });

  if (trip.status === "finalized" && (previous === "going") !== (answer === "going")) {
    await notifyGroupMembers(trip.groupId, user.id, {
      type: NotificationType.trip_updated,
      title: answer === "going" ? "Someone's joining" : "Change of plans",
      message: `${personName(user) ?? FORMER_MEMBER} ${NEWS[answer]} '${trip.name}'`,
      relatedTripId: tripId,
    });
  }
}
