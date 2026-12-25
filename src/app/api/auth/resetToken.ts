import { createHash, randomBytes } from "node:crypto";

export const newResetToken = () => randomBytes(32).toString("base64url");

/** What is stored, so that reading the database doesn't hand out working links. */
export const hashResetToken = (token: string) => createHash("sha256").update(token).digest("hex");
