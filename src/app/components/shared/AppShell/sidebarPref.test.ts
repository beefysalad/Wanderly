import { afterEach, beforeEach, expect, it, vi } from "vitest";

let saved: Map<string, string>;
/** A fresh copy each time, as after a reload. */
const load = async () => {
  vi.resetModules();
  return import("./sidebarPref");
};

beforeEach(() => {
  saved = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => void saved.set(key, value),
  });
});
afterEach(() => vi.unstubAllGlobals());

it("starts open, folds, and is still folded after a reload", async () => {
  const pref = await load();
  expect(pref.isSidebarSlim()).toBe(false);
  pref.setSidebarSlim(true);
  expect(pref.isSidebarSlim()).toBe(true);

  const reloaded = await load();
  expect(reloaded.isSidebarSlim()).toBe(true);
  reloaded.setSidebarSlim(false);
  expect((await load()).isSidebarSlim()).toBe(false);
});

it("tells the page when it changes, until the page stops listening", async () => {
  const pref = await load();
  const listener = vi.fn();
  const stop = pref.onSidebarChange(listener);
  pref.setSidebarSlim(true);
  stop();
  pref.setSidebarSlim(false);
  expect(listener).toHaveBeenCalledOnce();
});

it("still folds when the browser blocks storage", async () => {
  const blocked = () => {
    throw new Error("denied");
  };
  vi.stubGlobal("localStorage", { getItem: blocked, setItem: blocked });
  const pref = await load();
  expect(pref.isSidebarSlim()).toBe(false);
  pref.setSidebarSlim(true);
  expect(pref.isSidebarSlim()).toBe(true);
});
