import type { Caller } from "./caller";

/** A signed-in user for tests, with whatever the test cares about. */
export const asCaller = (user: Partial<Caller> = {}): Caller => ({
  id: "u1",
  name: "Ana",
  email: "ana@x.com",
  emailVerified: true,
  ...user,
});
