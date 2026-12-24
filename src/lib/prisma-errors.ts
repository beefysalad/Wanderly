import { errorCode } from "./utils/errorCode";

/** The write collided with a unique constraint, e.g. two requests creating the same row. */
export const isUniqueConstraintError = (error: unknown) => errorCode(error) === "P2002";

/** An update or delete targeted a row that no longer exists. */
export const isRecordNotFoundError = (error: unknown) => errorCode(error) === "P2025";
