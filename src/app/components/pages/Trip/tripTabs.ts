export type TabType = "daily" | "schedule" | "calendar" | "expenses" | "budget";

/** In the order they are shown. The ids are what the `?tab=` link uses. */
export const TRIP_TABS: { id: TabType; label: string }[] = [
  { id: "daily", label: "Day" },
  { id: "schedule", label: "Timeline" },
  { id: "calendar", label: "Calendar" },
  { id: "expenses", label: "Expenses" },
  { id: "budget", label: "Budget" },
];

/** The budget is for members only. */
export const GUEST_TABS = TRIP_TABS.filter((tab) => tab.id !== "budget");

/** The tab a `?tab=` value names, or null when it names none of the ones on offer. */
export function parseTabParam(value: string | null, tabs = TRIP_TABS): TabType | null {
  return tabs.find((tab) => tab.id === value)?.id ?? null;
}

/** Which way the panel slides when going from one tab to another. */
export function tabDirection(from: TabType, to: TabType): "goL" | "goR" {
  const place = (id: TabType) => TRIP_TABS.findIndex((tab) => tab.id === id);
  return place(to) < place(from) ? "goL" : "goR";
}
