import { QueryCache, QueryClient, QueryObserver, type QueryKey } from "@tanstack/react-query";
import { AxiosError, type AxiosResponse } from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { queryKeys } from "@/src/hooks/queryKeys";
import type { RealtimeEvent } from "@/src/shared/realtime";
import { handleRealtimeEvent } from "./handleEvent";
import { dropLostAccess } from "./lostAccess";
import { forgetTrips, LIVE_KEYS, refresh, staleKeys } from "./refresh";

const refusal = (status: number) =>
  new AxiosError("no", undefined, undefined, undefined, { status } as AxiosResponse);

const group = (trips = ["t1", "t2"]) => ({
  group: {
    id: "g1",
    memberIds: { "ana@x.com": "u-ana", "ben@x.com": "u-ben" },
    memberNames: { "ana@x.com": "Ana", "ben@x.com": "Ben" },
    trips: trips.map((id) => ({ id, name: `Trip ${id}`, activities: [{ id: "a1", title: "Museum" }] })),
  },
});
const expenses = (...descriptions: string[]) => ({
  expenses: descriptions.map((description, i) => ({ id: `e${i + 1}`, description })),
});

let client: QueryClient;
let show: ReturnType<typeof vi.fn<(announcement: unknown) => void>>;

/** An open page: refetches like the real one, answering with whatever `server` returns. */
function openPage(queryKey: QueryKey, server: () => unknown) {
  const queryFn = vi.fn(async () => server());
  const observer = new QueryObserver(client, { queryKey, queryFn, retry: false, staleTime: Infinity });
  observer.subscribe(() => {});
  return { queryFn, data: () => observer.getCurrentResult().data, error: () => observer.getCurrentResult().error };
}
const handle = (event: RealtimeEvent, over: { userId?: string | null; open?: boolean } = {}) =>
  handleRealtimeEvent(event, {
    queryClient: client,
    userId: over.userId === undefined ? "u-ben" : over.userId,
    isOpen: () => over.open ?? true,
    show,
  });
const settle = () => new Promise((resolve) => setTimeout(resolve, 5));

const ids = { groupId: "g1", tripId: "t1", actorId: "u-ana" };

beforeEach(() => {
  show = vi.fn();
  client = new QueryClient({
    queryCache: new QueryCache({ onError: (error, query) => dropLostAccess(client, error, query) }),
  });
  client.setQueryData(queryKeys.groups.detail("g1"), group());
});

describe("toasts", () => {
  it("names the person and a new expense from the refetched data", async () => {
    client.setQueryData(queryKeys.expenses.trip("t1"), expenses());
    openPage(queryKeys.expenses.trip("t1"), () => expenses("Dinner"));

    await handle({ type: "expense:created", ...ids, itemId: "e1" });

    expect(show).toHaveBeenCalledWith({ tone: "success", message: "Ana created an expense", description: "Dinner" });
  });

  it("names a deleted expense from the copy it still had", async () => {
    client.setQueryData(queryKeys.expenses.trip("t1"), expenses("Dinner"));
    openPage(queryKeys.expenses.trip("t1"), () => expenses());

    await handle({ type: "expense:deleted", ...ids, itemId: "e1" });

    expect(show).toHaveBeenCalledWith({ tone: "error", message: "Ana deleted an expense", description: "Dinner" });
  });

  it("names trips and activities, and says Someone when the person or item isn't known", async () => {
    await handle({ type: "trip:updated", ...ids });
    await handle({ type: "activity:updated", ...ids, itemId: "a1" });
    await handle({ type: "expense:updated", ...ids, actorId: "u-gone", itemId: "e9" });

    expect(show.mock.calls.map(([toast]) => toast)).toEqual([
      { tone: "info", message: "Ana updated a trip", description: "Trip t1" },
      { tone: "info", message: "Ana updated an activity", description: "Museum" },
      { tone: "info", message: "Someone updated an expense", description: undefined },
    ]);
  });

  it("says who locked a trip in", async () => {
    await handle({ type: "trip:locked", ...ids });

    expect(show).toHaveBeenCalledWith({ tone: "success", message: "Ana locked in a trip", description: "Trip t1" });
    expect(staleKeys({ type: "trip:locked", ...ids })).toEqual([queryKeys.groups.all]);
  });

  it("stays quiet for your own change, and a group that isn't open, but still refetches", async () => {
    const page = openPage(queryKeys.expenses.trip("t1"), () => expenses("Dinner"));
    await settle();
    page.queryFn.mockClear();

    await handle({ type: "expense:updated", ...ids, actorId: "u-ben", itemId: "e1" });
    await handle({ type: "expense:updated", ...ids, itemId: "e1" }, { open: false });

    expect(show).not.toHaveBeenCalled();
    expect(page.queryFn).toHaveBeenCalledTimes(2);
  });

  it("shows a guest everyone's changes", async () => {
    await handle({ type: "trip:updated", ...ids }, { userId: null });

    expect(show).toHaveBeenCalledTimes(1);
  });

  it("says nothing once the person has moved on, or switched accounts, during the refetch", async () => {
    let open = true;
    openPage(queryKeys.groups.detail("g1"), () => {
      open = false;
      return group(["t2"]);
    });
    client.setQueryData(queryKeys.groups.detail("g1"), group());

    await handleRealtimeEvent(
      { type: "trip:deleted", ...ids },
      { queryClient: client, userId: "u-ben", isOpen: () => open, show },
    );

    expect(show).not.toHaveBeenCalled();
  });

  it("is harmless when the same event arrives twice", async () => {
    const page = openPage(queryKeys.groups.detail("g1"), () => group(["t2"]));
    const event = { type: "trip:deleted", ...ids } as const;

    await handle(event);
    await handle(event);

    expect(page.data()).toEqual(group(["t2"]));
  });
});

describe("refresh", () => {
  it("asks again when the first load was already under way, since its answer may be older than the event", async () => {
    let answer: (value: unknown) => void = () => {};
    const responses = [new Promise((resolve) => (answer = resolve)), Promise.resolve(expenses("Dinner"))];
    const page = openPage(queryKeys.expenses.trip("t1"), () => responses.shift());

    const refreshed = refresh(client, [queryKeys.expenses.trip("t1")]);
    answer(expenses());
    await refreshed;

    expect(page.data()).toEqual(expenses("Dinner"));
    expect(page.queryFn).toHaveBeenCalledTimes(2);
  });
});

describe("forgetTrips", () => {
  it("drops every trip's money data for a group, without needing a live update", () => {
    for (const trip of ["t1", "t2"]) {
      client.setQueryData(queryKeys.expenses.trip(trip), expenses("Dinner"));
      client.setQueryData(queryKeys.paymentLogs.trip(trip), {});
    }
    client.setQueryData(queryKeys.expenses.trip("other"), expenses("Lunch"));

    forgetTrips(client, "g1");

    for (const trip of ["t1", "t2"]) {
      expect(client.getQueryData(queryKeys.expenses.trip(trip))).toBeUndefined();
      expect(client.getQueryData(queryKeys.paymentLogs.trip(trip))).toBeUndefined();
    }
    expect(client.getQueryData(queryKeys.expenses.trip("other"))).toEqual(expenses("Lunch"));
  });
});

describe("staleKeys", () => {
  it("covers expenses when an activity they link to is deleted", () => {
    expect(staleKeys({ type: "activity:deleted", ...ids, itemId: "a1" })).toContainEqual(queryKeys.expenses.trip("t1"));
  });

  it("covers the lists as well as the group when someone answers, without a toast", async () => {
    const event = { type: "answer:changed", ...ids } as const;
    expect(staleKeys(event)).toEqual([queryKeys.groups.all]);
    await handle(event);
    expect(show).not.toHaveBeenCalled();
  });

  it("covers a trip's ideas when they, an activity or the members change", () => {
    expect(staleKeys({ type: "idea:changed", ...ids, itemId: "i1" })).toEqual([queryKeys.ideas.trip("t1")]);
    expect(staleKeys({ type: "activity:deleted", ...ids, itemId: "a1" })).toContainEqual(queryKeys.ideas.trip("t1"));
    expect(staleKeys({ type: "group:updated", groupId: "g1" })).toContainEqual(queryKeys.ideas.all);
  });

  it("covers payment logs for every expense change", () => {
    expect(staleKeys({ type: "expense:updated", ...ids, itemId: "e1" })).toContainEqual(
      queryKeys.paymentLogs.trip("t1"),
    );
  });
});

describe("losing access", () => {
  const refuse = (status: number) => () => {
    throw refusal(status);
  };

  it.each(["group:left", "group:deleted"] as const)("clears the group from open pages on %s", async (type) => {
    client.setQueryData(queryKeys.expenses.trip("t1"), expenses("Dinner"));
    const groupPage = openPage(queryKeys.groups.detail("g1"), refuse(403));
    const expensesPage = openPage(queryKeys.expenses.trip("t1"), refuse(403));

    await handle({ type, groupId: "g1", actorId: "u-ben" });
    await settle();

    expect(groupPage.data()).toBeUndefined();
    expect(groupPage.error()).toBeTruthy();
    expect(expensesPage.data()).toBeUndefined();
  });

  it("clears it when that event was missed and catching up is refused, without asking in a loop", async () => {
    client.setQueryData(queryKeys.expenses.trip("t1"), expenses("Dinner"));
    const groupPage = openPage(queryKeys.groups.detail("g1"), refuse(403));
    const expensesPage = openPage(queryKeys.expenses.trip("t1"), refuse(403));

    await refresh(client, LIVE_KEYS);
    await settle();
    const calls = groupPage.queryFn.mock.calls.length;
    await settle();

    expect(groupPage.data()).toBeUndefined();
    expect(expensesPage.data()).toBeUndefined();
    expect(groupPage.queryFn).toHaveBeenCalledTimes(calls);
    expect(calls).toBeLessThanOrEqual(4);
  });

  it("keeps the group and its other trip when only one trip was deleted while away", async () => {
    client.setQueryData(queryKeys.expenses.trip("t1"), expenses("Dinner"));
    client.setQueryData(queryKeys.expenses.trip("t2"), expenses("Lunch"));
    const groupPage = openPage(queryKeys.groups.detail("g1"), () => group(["t2"]));
    const gone = openPage(queryKeys.expenses.trip("t1"), refuse(404));
    const kept = openPage(queryKeys.expenses.trip("t2"), () => expenses("Lunch"));

    await refresh(client, LIVE_KEYS);
    await settle();

    expect(gone.data()).toBeUndefined();
    expect(kept.data()).toEqual(expenses("Lunch"));
    expect(groupPage.data()).toEqual(group(["t2"]));
  });

  it("keeps showing the last copy when the server or connection fails", async () => {
    const groupPage = openPage(queryKeys.groups.detail("g1"), refuse(500));

    await refresh(client, LIVE_KEYS);
    await settle();

    expect(groupPage.data()).toEqual(group());
  });
});
