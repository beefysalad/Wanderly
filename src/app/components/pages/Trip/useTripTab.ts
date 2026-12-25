import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { parseTabParam, resolveTab, tabDirection, type TabType, type TripTab } from "./tripTabs";

/** The open tab, read from and written to the `?tab=` query param, and which way its panel slides in. */
export function useTripTab(tabs: TripTab[]) {
  const param = parseTabParam(useSearchParams().get("tab"));
  const [state, setState] = useState<{ tab: TabType | null; direction?: "goL" | "goR" }>({ tab: param });

  const open = (tab: TabType) =>
    setState((current) =>
      current.tab === tab ? current : { tab, direction: tabDirection(current.tab ?? "overview", tab) },
    );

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

  return { activeTab: resolveTab(state.tab, tabs), direction: state.direction, changeTab };
}
