/** Prisma's error code, read structurally so callers don't need the Prisma runtime. */
function prismaErrorCode(error: unknown): string | null {
  if (typeof error !== "object" || error === null || !("code" in error)) return null;
  return typeof error.code === "string" ? error.code : null;
}

/** The write collided with a unique constraint, e.g. two requests creating the same row. */
export const isUniqueConstraintError = (error: unknown) => prismaErrorCode(error) === "P2002";

/** An update or delete targeted a row that no longer exists. */
export const isRecordNotFoundError = (error: unknown) => prismaErrorCode(error) === "P2025";
