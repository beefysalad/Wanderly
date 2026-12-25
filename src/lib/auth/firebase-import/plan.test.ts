import { describe, expect, it } from "vitest";
import { planImport, type FirebaseAccount } from "./plan";

const row = { id: "u1", email: "ana@x.com", firebaseId: "f1" };
const account = (changes: Partial<FirebaseAccount> = {}): FirebaseAccount => ({
  uid: "f1",
  email: "ana@x.com",
  emailVerified: true,
  disabled: false,
  passwordHash: "aGFzaA==",
  passwordSalt: "c2FsdA==",
  metadata: { lastSignInTime: "Thu, 24 Dec 2026 10:00:00 GMT" },
  providerData: [{ providerId: "password", uid: "ana@x.com" }],
  ...changes,
});
const google = (uid: string) => ({ providerId: "google.com", uid });

describe("planImport", () => {
  it("copies a password under the user's own id, with the last sign-in", () => {
    expect(planImport([row], [account()])).toEqual({
      users: [
        {
          userId: "u1",
          email: "ana@x.com",
          emailVerified: true,
          disabled: false,
          lastLoginAt: new Date("2026-12-24T10:00:00Z"),
          methods: [{ providerId: "credential", accountId: "u1", password: "firebase:c2FsdA==:aGFzaA==" }],
        },
      ],
      problems: [],
      notes: [],
    });
  });

  it("copies Google by Google's id, next to a password if there is one", () => {
    const both = account({ providerData: [google("g1"), { providerId: "password", uid: "ana@x.com" }] });
    expect(planImport([row], [both]).users[0].methods).toEqual([
      { providerId: "google", accountId: "g1", password: null },
      { providerId: "credential", accountId: "u1", password: "firebase:c2FsdA==:aGFzaA==" },
    ]);
  });

  it("keeps an account blocked or unverified, and copes with one that never signed in", () => {
    const plan = planImport([row], [account({ disabled: true, emailVerified: false, metadata: {} })]);
    expect(plan.users[0]).toMatchObject({ disabled: true, emailVerified: false, lastLoginAt: null });
  });

  it.each([
    ["no account with that id, even when the email matches", account({ uid: "other" }), "no Firebase account"],
    ["a different email", account({ email: "ben@x.com" }), "different email, ben@x.com"],
    ["a password without its hash", account({ passwordHash: undefined }), "didn't include its hash"],
    ["another kind of sign-in", account({ providerData: [{ providerId: "phone", uid: "+63" }] }), "with phone"],
    ["no way to sign in", account({ providerData: [] }), "no way to sign in"],
  ])("stops on %s", (_name, firebase, problem) => {
    expect(planImport([row], [firebase]).problems.join()).toContain(problem);
  });

  it("stops on an email saved with capital letters", () => {
    expect(planImport([{ ...row, email: "Ana@x.com" }], [account()]).problems.join()).toContain("capital letters");
  });

  it("stops when two users share a Google account", () => {
    const rows = [row, { id: "u2", email: "ben@x.com", firebaseId: "f2" }];
    const accounts = [
      account({ providerData: [google("g1")] }),
      account({ uid: "f2", email: "ben@x.com", providerData: [google("g1")] }),
    ];
    expect(planImport(rows, accounts).problems).toEqual(["ben@x.com: shares a Google account with ana@x.com"]);
  });

  it("skips placeholder rows and Firebase accounts nobody used, and says so", () => {
    const placeholder = { id: "u9", email: "mike.dummy@example.com", firebaseId: "dummy_mike_seed" };
    const plan = planImport([placeholder], [account()]);
    expect(plan.users).toEqual([]);
    expect(plan.problems).toEqual([]);
    expect(plan.notes).toHaveLength(2);
  });
});
