import { DEMO_GROUP_CODE } from "./demoTrip";

const CODE_LENGTH = 6;
// Excludes the look-alikes 0, O, I and 1.
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function randomCode(): string {
  return Array.from({ length: CODE_LENGTH }, () =>
    CODE_CHARS.charAt(Math.floor(Math.random() * CODE_CHARS.length)),
  ).join("");
}

/** A random group code, never the demo trip's. Uniqueness is enforced by the database on insert. */
export function generateGroupCode(): string {
  let code = randomCode();
  while (code === DEMO_GROUP_CODE) code = randomCode();
  return code;
}
