import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { parkInvite, takeInvite } from "./pending-invite";

beforeEach(() => {
  const store = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
    removeItem: (key: string) => store.delete(key),
  });
});
afterEach(() => vi.unstubAllGlobals());

describe("pending invite", () => {
  it("hands a remembered invite over exactly once", () => {
    parkInvite("ABC234");

    expect(takeInvite()).toBe("ABC234");
    expect(takeInvite()).toBeNull();
  });

  it("is empty when nobody was invited", () => {
    expect(takeInvite()).toBeNull();
  });
});
