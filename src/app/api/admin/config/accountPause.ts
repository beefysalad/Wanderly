import { AppError } from "@/src/lib/errors";
import { ACCOUNT_CHANGES_PAUSED, ACCOUNT_CHANGES_PAUSED_STATUS } from "@/src/shared/accountPause";
import { findAppConfig } from "./repository";

/**
 * Refuses new accounts and password changes while an admin has paused them, so nothing changes in
 * Firebase between copying the accounts out of it and switching to the copy. Read fresh every time:
 * a cached answer could let one through.
 */
export async function assertAccountChangesOpen() {
  const config = await findAppConfig(ACCOUNT_CHANGES_PAUSED);
  if (config?.value === true) {
    throw new AppError(
      "We're updating how accounts work. Please try again in a few minutes.",
      ACCOUNT_CHANGES_PAUSED_STATUS,
    );
  }
}
