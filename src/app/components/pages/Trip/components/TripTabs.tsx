"use client";

import { useLayoutEffect, useRef } from "react";
import { prefersStill } from "../../../shared/Site/engine/scrollEngine";
import type { TRIP_TABS, TabType } from "../tripTabs";

interface TripTabsProps {
  tabs: typeof TRIP_TABS;
  activeTab: TabType;
  onChange: (tab: TabType) => void;
}

/** The row of tabs that sticks under the top bar, with an amber pill that slides to the open one. */
export function TripTabs({ tabs, activeTab, onChange }: TripTabsProps) {
  const bar = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const list = row.current;
    if (!list) return;
    const place = () => {
      const tab = list.querySelector<HTMLElement>('[aria-selected="true"]');
      if (!tab || !pill.current) return;
      pill.current.style.width = `${tab.offsetWidth}px`;
      pill.current.style.transform = `translateX(${tab.offsetLeft}px)`;
      list.scrollTo({
        left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2,
        behavior: prefersStill() ? "auto" : "smooth",
      });
    };
    place();
    const resized = new ResizeObserver(place);
    resized.observe(list);
    return () => resized.disconnect();
  }, [activeTab]);

  const choose = (tab: TabType) => {
    onChange(tab);
    // Deep in a long tab, the next one should start at its top.
    const hero = bar.current?.previousElementSibling as HTMLElement | null;
    const start = hero ? hero.offsetTop + hero.offsetHeight - 66 : 0;
    if (window.scrollY > start) window.scrollTo({ top: start, behavior: "instant" });
  };

  return (
    <div className='tabs' ref={bar}>
      <div role='tablist' ref={row}>
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            type='button'
            role='tab'
            id={`tab-${id}`}
            aria-selected={activeTab === id}
            aria-controls='trip-panel'
            onClick={() => choose(id)}
          >
            {label}
          </button>
        ))}
        <i className='ind' ref={pill} />
      </div>
    </div>
  );
}
