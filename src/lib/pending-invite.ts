const FROM_INVITE_KEY = "fromInvite";
const GROUP_CODE_KEY = "groupCode";

/** Remembers an invite while a signed-out visitor creates an account or logs in. */
export function parkInvite(groupCode: string): void {
  localStorage.setItem(FROM_INVITE_KEY, "true");
  localStorage.setItem(GROUP_CODE_KEY, groupCode);
}

/** The remembered invite's group code, if any. It is forgotten, so it can only be used once. */
export function takeInvite(): string | null {
  const groupCode = localStorage.getItem(FROM_INVITE_KEY) === "true" ? localStorage.getItem(GROUP_CODE_KEY) : null;
  localStorage.removeItem(FROM_INVITE_KEY);
  localStorage.removeItem(GROUP_CODE_KEY);
  return groupCode;
}
