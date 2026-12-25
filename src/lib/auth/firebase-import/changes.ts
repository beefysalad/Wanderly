import type { ImportedUser, SignInMethod } from "./plan";

const fingerprint = (methods: SignInMethod[]) =>
  methods
    .map(({ providerId, accountId, password }) => `${providerId} ${accountId} ${password ?? ""}`)
    .sort()
    .join("\n");

/** How what Firebase has now compares with what was copied before. */
export function importStatus(user: ImportedUser, copied: SignInMethod[]): "new" | "same" | "changed" {
  if (copied.length === 0) return "new";
  return fingerprint(user.methods) === fingerprint(copied) ? "same" : "changed";
}
