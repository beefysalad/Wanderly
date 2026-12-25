/**
 * What the server last had for each value that shows a change before it's saved. A second change can start
 * while the first is still saving, so "what was on screen before" isn't always something that was saved.
 */
export function savedValues<T>() {
  const entries = new Map<string, { value: T; pending: number }>();

  const settle = (key: string) => {
    const entry = entries.get(key);
    if (!entry) return null;
    entry.pending -= 1;
    if (entry.pending > 0) return null;
    entries.delete(key);
    return { value: entry.value };
  };

  return {
    /** A change starts; `current` is what's on screen now. */
    begin(key: string, current: T) {
      const entry = entries.get(key) ?? { value: current, pending: 0 };
      entry.pending += 1;
      entries.set(key, entry);
    },
    /** A change was saved. */
    save(key: string, value: T) {
      const entry = entries.get(key);
      if (entry) entry.value = value;
      settle(key);
    },
    /** A change failed. Gives the value to go back to, or null while a newer change is still saving. */
    fail: settle,
  };
}

type SavedValues<T> = ReturnType<typeof savedValues<T>>;

const shared = new WeakMap<object, Map<string, unknown>>();

/** One `savedValues` per kind for the whole app (its query client), as a change can outlive the page it was made on. */
export function sharedSavedValues<T>(owner: object, kind: string): SavedValues<T> {
  const kinds = shared.get(owner) ?? new Map<string, unknown>();
  shared.set(owner, kinds);
  if (!kinds.has(kind)) kinds.set(kind, savedValues<T>());
  return kinds.get(kind) as SavedValues<T>;
}
