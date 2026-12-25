/** Why Google sign-in was refused, as `?error=` on the login page. The first is Better Auth's own. */
export const GOOGLE_REFUSED = {
  unverifiedEmail: "account_not_linked",
  reservedEmail: "email_not_allowed",
  paused: "account_changes_paused",
  disabled: "account_disabled",
} as const;
