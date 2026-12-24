import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { TRIP_TABS, parseTabParam, tabDirection, type TabType } from "./tripTabs";

/** The open tab, read from and written to the `?tab=` query param, and which way its panel slides in. */
export function useTripTab(tabs = TRIP_TABS) {
  const param = parseTabParam(useSearchParams().get("tab"), tabs);
  const [state, setState] = useState<{ tab: TabType; direction?: "goL" | "goR" }>({ tab: param ?? "daily" });

  const open = (tab: TabType) =>
    setState((current) => (current.tab === tab ? current : { tab, direction: tabDirection(current.tab, tab) }));

  // A link to another tab of the same trip only changes the query param.
  useEffect(() => {
    if (param) open(param);
  }, [param]);

  const changeTab = (tab: TabType) => {
    open(tab);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", tab);
    // Updates useSearchParams without asking the server for the page again.
    window.history.replaceState(null, "", url);
  };

  return { activeTab: state.tab, direction: state.direction, changeTab };
}
