import { errorCode } from "./utils/errorCode";

/** The write collided with a unique constraint, e.g. two requests creating the same row. */
export const isUniqueConstraintError = (error: unknown) => errorCode(error) === "P2002";

/** An update or delete targeted a row that no longer exists. */
export const isRecordNotFoundError = (error: unknown) => errorCode(error) === "P2025";

/** Postgres ended a transaction because of a deadlock or a conflicting write; running it again can work. */
export const isWriteConflictError = (error: unknown) => errorCode(error) === "P2034";
