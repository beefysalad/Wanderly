import { useSyncExternalStore } from "react";

function subscribe(listener: () => void) {
  document.addEventListener("visibilitychange", listener);
  return () => document.removeEventListener("visibilitychange", listener);
}

/** Whether the person is looking at another tab or app. */
export const usePageHidden = () => useSyncExternalStore(subscribe, () => document.hidden, () => false);
