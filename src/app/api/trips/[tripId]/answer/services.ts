import { NotificationType } from "@prisma/client";
import type { DecodedIdToken } from "firebase-admin/auth";
import { logger } from "@/src/lib/logger";
import { FORMER_MEMBER, personName } from "../../../groups/transformers";
import { notifyGroupMembers } from "../../../notifications/notifyMembers";
import { publishToGroup } from "../../../realtime/publish";
import { syncUserToDatabaseService } from "../../../sync/syncService";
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
export async function saveAnswerService(token: DecodedIdToken, tripId: string, { answer }: AnswerBody) {
  const user = await syncUserToDatabaseService(token);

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
