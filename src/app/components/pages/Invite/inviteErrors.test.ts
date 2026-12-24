import { AxiosError, type AxiosResponse } from "axios";
import { describe, expect, it } from "vitest";
import { inviteErrorMessage, isAlreadyMember } from "./inviteErrors";

const failed = (error: string) =>
  new AxiosError("Request failed", undefined, undefined, undefined, { data: { error } } as AxiosResponse);

describe("invite errors", () => {
  it("recognises someone who is already in the group", () => {
    expect(isAlreadyMember(failed("User is already a member of this group"))).toBe(true);
    expect(isAlreadyMember(failed("Group not found"))).toBe(false);
  });

  it("explains a bad link and passes other messages through", () => {
    expect(inviteErrorMessage(failed("Group not found"))).toMatch(/^Invalid invite link/);
    expect(inviteErrorMessage(failed("Too many requests"))).toBe("Too many requests");
    expect(inviteErrorMessage(new Error("boom"))).toBe("Failed to join group");
  });
});
