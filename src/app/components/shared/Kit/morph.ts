import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

// The picture that was tapped last. Only it takes part in the page transition: the same group can be on a
// page several times, and a transition name may only be used once.
let tapped = "";
const listeners = new Set<() => void>();

export function setTapped(key: string) {
  if (key === tapped) return;
  // The name has to be on the page before the browser takes its "before" picture.
  flushSync(() => {
    tapped = key;
    listeners.forEach((listener) => listener());
  });
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function useIsTapped(key: string) {
  return useSyncExternalStore(
    subscribe,
    () => tapped === key,
    () => false,
  );
}
