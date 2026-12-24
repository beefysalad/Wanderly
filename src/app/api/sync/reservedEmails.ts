import { DEMO_OWNER_EMAIL } from "../groups/demoTrip";

// Shared across every account seeded before this feature was removed (see issue #237). Kept as a
// guard until scripts/cleanup-legacy-seeded-data.ts has actually been run against production and
// these rows no longer exist; safe to drop all but the demo owner afterward.
const RESERVED_EMAILS = new Set([
  "eleven.dummy@example.com",
  "mike.dummy@example.com",
  "steve.dummy@example.com",
  DEMO_OWNER_EMAIL,
]);

export function isReservedEmail(email: string): boolean {
  return RESERVED_EMAILS.has(email.toLowerCase());
}
