"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import type { Activity } from "@/src/shared/types";
import { cn } from "@/src/lib/utils";
import { cssVars } from "../../../shared/Kit/cssVars";
import { activitiesOn, dayKey, overlappingActivityIds, tripDays } from "../tripView";
import { useDayPager } from "../useDayPager";
import { ActivityItem, TickButton } from "./ActivityItem";

export interface DaysProps {
  startDate: Date;
  endDate: Date;
  activities: Activity[];
  activityHref: (activity: Activity) => string;
  /** Left out for a read-only viewer. */
  onToggleDone?: (id: string) => void;
  /** Where "Add" leads for a day; left out for a read-only viewer. */
  addHref?: (date: Date) => string;
}

const weekday = (date: Date, style: "long" | "short") => date.toLocaleDateString("en-US", { weekday: style });

/** A strip of days above a pager with one day per page; swiping the pager and tapping the strip stay in step. */
export function DayView({
  startDate,
  endDate,
  activities,
  activityHref,
  onToggleDone,
  addHref,
  initialDay = 0,
}: DaysProps & { initialDay?: number }) {
  const days = tripDays(startDate, endDate).map((date) => ({ date, plans: activitiesOn(activities, date) }));
  const { strip, pager, selected, goTo, onScroll, onKeyDown } = useDayPager(days.length, initialDay);

  return (
    <>
      <div className='strip' ref={strip}>
        {days.map(({ date, plans }, index) => (
          <button
            key={dayKey(date)}
            type='button'
            aria-pressed={index === selected}
            aria-label={date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
            onClick={() => goTo(index)}
          >
            <small>{weekday(date, "short")}</small>
            <b>{date.getDate()}</b>
            <i>
              {plans.slice(0, 6).map((plan) => (
                <u key={plan.id} className={cn(plan.done && "y")} />
              ))}
            </i>
          </button>
        ))}
      </div>
      <div
        className='pager'
        ref={pager}
        tabIndex={0}
        role='group'
        aria-label='Days'
        onScroll={onScroll}
        onKeyDown={onKeyDown}
      >
        {days.map(({ date, plans }) => {
          const done = plans.filter((plan) => plan.done).length;
          const clashing = overlappingActivityIds(plans);
          return (
            <section key={dayKey(date)}>
              <div className='sh'>
                <h2>{weekday(date, "long")}</h2>
                {plans.length > 0 ? (
                  <span
                    className='dial'
                    style={cssVars({ p: done / plans.length })}
                    role='img'
                    aria-label={`${done} of ${plans.length} done`}
                  >
                    {done}/{plans.length}
                  </span>
                ) : null}
              </div>
              <ol className='acts'>
                {plans.map((plan, index) => (
                  <ActivityItem
                    key={plan.id}
                    activity={plan}
                    index={index}
                    href={activityHref(plan)}
                    overlaps={clashing.has(plan.id)}
                    lead={<TickButton activity={plan} onToggle={onToggleDone} />}
                  />
                ))}
                {plans.length === 0 ? (
                  <li className='free'>{addHref ? "Free day. Leave it, or fill it." : "Free day"}</li>
                ) : null}
              </ol>
              {addHref ? (
                <Link className='addrow' href={addHref(date)}>
                  <Plus className='ic' />
                  Add to {weekday(date, "long")}
                </Link>
              ) : null}
            </section>
          );
        })}
      </div>
    </>
  );
}
