const GUEST_ID_KEY = "wanderly_guest_id";

/** A random id for this browser, so Ably counts a returning guest once. It isn't linked to a name. */
export function getGuestId(): string {
  const stored = localStorage.getItem(GUEST_ID_KEY);
  if (stored) return stored;
  const id = crypto.randomUUID();
  localStorage.setItem(GUEST_ID_KEY, id);
  return id;
}
