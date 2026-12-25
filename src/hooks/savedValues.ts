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
