import { describe, expect, it, vi } from "vitest";
import { firebaseHashSettings, isFirebasePassword, storedFirebasePassword, verifyFirebasePassword } from "./firebasePassword";

// The sample project and account Firebase publishes at https://github.com/firebase/scrypt.
const settings = {
  signerKey: "jxspr8Ki0RYycVU8zykbdLGjFQ3McFUH0uiiTvC8pVMXAn210wjLNmdZJzxUECKbm0QsEmYUSDzZvpjeJ9WmXA==",
  saltSeparator: "Bw==",
  rounds: 8,
  memCost: 14,
};
const stored = storedFirebasePassword({
  salt: "42xEC+ixf3L2lw==",
  hash: "lSrfV15cpx95/sZS2W9c9Kp6i/LVgQNDNC/qzrCnh1SAyZvqmZqAjTdn3aoItz+VHjoZilo78198JAdRuid5lQ==",
});

describe("verifyFirebasePassword", () => {
  it("accepts the right password and refuses others", async () => {
    await expect(verifyFirebasePassword(stored, "user1password", settings)).resolves.toBe(true);
    await expect(verifyFirebasePassword(stored, "user1Password", settings)).resolves.toBe(false);
    await expect(verifyFirebasePassword(stored, "", settings)).resolves.toBe(false);
  });

  it("refuses a stored value that isn't a whole Firebase hash", async () => {
    for (const broken of ["firebase:", "firebase:c2FsdA==:", "firebase::aGFzaA==", "salt:key", ""]) {
      await expect(verifyFirebasePassword(broken, "user1password", settings)).resolves.toBe(false);
    }
  });

  it("tells Firebase's hashes from our own", () => {
    expect(isFirebasePassword(stored)).toBe(true);
    expect(isFirebasePassword("a1b2:c3d4")).toBe(false);
  });
});

describe("firebaseHashSettings", () => {
  it("fails loudly when a setting is missing", () => {
    vi.stubEnv("FIREBASE_HASH_SIGNER_KEY", "");
    expect(() => firebaseHashSettings()).toThrow("FIREBASE_HASH_");
    vi.unstubAllEnvs();
  });
});
