import { expect, it } from "vitest";
import { importStatus } from "./changes";
import type { ImportedUser, SignInMethod } from "./plan";

const password: SignInMethod = { providerId: "credential", accountId: "u1", password: "firebase:s:h" };
const google: SignInMethod = { providerId: "google", accountId: "g1", password: null };
const user = { methods: [password, google] } as ImportedUser;

it("tells what is new, unchanged or changed since the last copy", () => {
  expect(importStatus(user, [])).toBe("new");
  expect(importStatus(user, [google, password])).toBe("same");
  expect(importStatus(user, [google, { ...password, password: "firebase:s:other" }])).toBe("changed");
  expect(importStatus(user, [password])).toBe("changed");
});
