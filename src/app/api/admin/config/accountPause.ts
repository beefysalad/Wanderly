import { AppError } from "@/src/lib/errors";
import { ACCOUNT_CHANGES_PAUSED, ACCOUNT_CHANGES_PAUSED_STATUS } from "@/src/shared/accountPause";
import { findAppConfig } from "./repository";

/**
 * Whether an admin has paused new accounts and password changes, as during the move off Firebase. Read
 * fresh every time: a cached answer could let one through.
 */
export async function areAccountChangesPaused(): Promise<boolean> {
  return (await findAppConfig(ACCOUNT_CHANGES_PAUSED))?.value === true;
}

export async function assertAccountChangesOpen() {
  if (await areAccountChangesPaused()) {
    throw new AppError(
      "We're updating how accounts work. Please try again in a few minutes.",
      ACCOUNT_CHANGES_PAUSED_STATUS,
    );
  }
}
