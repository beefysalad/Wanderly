import { NextResponse } from "next/server";
import { z, ZodError } from "zod";
import { AppError } from "./errors";
import { logger } from "./logger";
import { isRecordNotFoundError, isUniqueConstraintError } from "./prisma-errors";

export function handleApiError(error: unknown): NextResponse {
  if (error instanceof ZodError) {
    return NextResponse.json(
      { error: "Invalid request", issues: z.flattenError(error) },
      { status: 400 },
    );
  }

  if (error instanceof AppError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }

  // `await req.json()` throws a SyntaxError for a malformed body. That is a
  // client mistake, not a server fault. Match on the message so an unrelated
  // SyntaxError from our own code still surfaces as a 500.
  if (error instanceof SyntaxError && /json/i.test(error.message)) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  // Two requests raced: one created or removed the row first. Not a server fault.
  if (isUniqueConstraintError(error)) {
    logger.warn("Request hit a unique constraint", { error });
    return NextResponse.json({ error: "This already exists" }, { status: 409 });
  }
  if (isRecordNotFoundError(error)) {
    logger.warn("Request targeted a missing record", { error });
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  logger.error("Unhandled API error", error);
  return NextResponse.json({ error: "Internal server error" }, { status: 500 });
}
