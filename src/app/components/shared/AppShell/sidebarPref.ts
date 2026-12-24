const KEY = "wanderly_sidebar_slim";

let slim: boolean | null = null;
const listeners = new Set<() => void>();

function readSaved(): boolean {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

/** Whether the sidebar is folded to its icons on this browser. */
export function isSidebarSlim(): boolean {
  slim ??= readSaved();
  return slim;
}

export function setSidebarSlim(next: boolean) {
  slim = next;
  try {
    localStorage.setItem(KEY, next ? "1" : "0");
  } catch {
    // Storage is blocked: it still folds, until the next reload.
  }
  listeners.forEach((listener) => listener());
}

export function onSidebarChange(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
