import type { TripStage } from "../../shared/tripStage";

export type TabType = "overview" | "daily" | "schedule" | "calendar" | "expenses";

export interface TripTab {
  id: TabType;
  label: string;
}

/** In the order they are shown. The ids are what the `?tab=` link uses. */
const TABS: TripTab[] = [
  { id: "overview", label: "Overview" },
  { id: "daily", label: "Day" },
  { id: "schedule", label: "Timeline" },
  { id: "calendar", label: "Calendar" },
  { id: "expenses", label: "Expenses" },
];

const FIRST_LABEL: Partial<Record<TripStage, string>> = { live: "Today", wrapped: "Recap" };

/** The tabs a trip has right now. Without dates there are no days, and once locked in the overview shows them. */
export function tripTabs({ stage, dated }: { stage: TripStage; dated: boolean }): TripTab[] {
  return TABS.filter(({ id }) => {
    if (id === "overview" || id === "expenses") return true;
    return dated && !(id === "daily" && stage === "locked");
  }).map((tab) => (tab.id === "overview" ? { ...tab, label: FIRST_LABEL[stage] ?? tab.label } : tab));
}

/** The tab to show: the one asked for if the trip has it, otherwise the overview. */
export function resolveTab(tab: TabType | null, tabs: TripTab[]): TabType {
  return tabs.find(({ id }) => id === tab)?.id ?? "overview";
}

/** The tab a `?tab=` value names, or null when there is no such tab. */
export function parseTabParam(value: string | null): TabType | null {
  return TABS.find((tab) => tab.id === value)?.id ?? null;
}

/** Which way the panel slides when going from one tab to another. */
export function tabDirection(from: TabType, to: TabType): "goL" | "goR" {
  const place = (id: TabType) => TABS.findIndex((tab) => tab.id === id);
  return place(to) < place(from) ? "goL" : "goR";
}
