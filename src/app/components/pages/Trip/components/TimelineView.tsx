"use client";

import {
  DndContext,
  PointerSensor,
  pointerWithin,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { GripVertical } from "lucide-react";
import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/src/lib/utils";
import type { Activity } from "@/src/shared/types";
import { activitiesOn, dayKey, dropDate, overlappingActivityIds, tripDays } from "../tripView";
import { useFlip } from "../useFlip";
import { ActivityItem, TickButton } from "./ActivityItem";
import type { DaysProps } from "./DayView";

interface MovableItemProps {
  activity: Activity;
  index: number;
  href: string;
  overlaps: boolean;
  onStep: (days: number) => void;
}

/** An activity with a handle: drag it, or use the up and down arrow keys, to move it to another day. */
function MovableItem({ activity, onStep, ...item }: MovableItemProps) {
  const { listeners, setNodeRef, transform, isDragging } = useDraggable({ id: activity.id });

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    onStep(event.key === "ArrowDown" ? 1 : -1);
  };

  return (
    <ActivityItem
      {...item}
      ref={setNodeRef}
      activity={activity}
      className={cn(isDragging && "drag")}
      // dnd-kit moves the row while it is dragged, so this inline style is unavoidable.
      style={transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined}
      lead={
        <button
          type='button'
          className='grip'
          aria-label={`Move ${activity.title} to another day. Use the up and down arrow keys.`}
          {...listeners}
          onKeyDown={onKeyDown}
        >
          <GripVertical className='ic' />
        </button>
      }
    />
  );
}

function TimelineDay({ date, index, children }: { date: Date; index: number; children: ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: dayKey(date) });
  return (
    <section ref={setNodeRef} className={cn(isOver && "hot")}>
      <div className='tld'>
        <b>{date.getDate()}</b>
        <span>
          {date.toLocaleDateString("en-US", { weekday: "long" })}
          <small>Day {index + 1}</small>
        </span>
      </div>
      <ol className='acts'>{children}</ol>
    </section>
  );
}

interface TimelineViewProps extends Omit<DaysProps, "addHref"> {
  /** Left out for a read-only viewer, who gets ticks instead of handles. */
  onUpdateActivity?: (id: string, updates: Partial<Activity>) => void;
}

/** Every day of the trip down the page. */
export function TimelineView({
  startDate,
  endDate,
  activities,
  activityHref,
  onToggleDone,
  onUpdateActivity,
}: TimelineViewProps) {
  const list = useRef<HTMLDivElement>(null);
  const days = tripDays(startDate, endDate);
  const clashing = overlappingActivityIds(activities);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  useFlip(list, activities.map(({ id, date, startTime }) => `${id}:${date}:${startTime}`).join());

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    const moved = activities.find(({ id }) => id === active.id);
    const date = over && moved ? dropDate(moved, String(over.id), activities) : null;
    if (moved && date) onUpdateActivity?.(moved.id, { date });
  };

  return (
    <DndContext sensors={sensors} collisionDetection={pointerWithin} onDragEnd={onDragEnd}>
      {onUpdateActivity ? <p className='mute'>Drag a plan by its handle to move it to another day.</p> : null}
      <div className='tl' ref={list}>
        {days.map((date, dayIndex) => {
          const plans = activitiesOn(activities, date);
          return (
            <TimelineDay key={dayKey(date)} date={date} index={dayIndex}>
              {plans.map((plan, index) => {
                const item = { activity: plan, index, href: activityHref(plan), overlaps: clashing.has(plan.id) };
                if (!onUpdateActivity) {
                  return (
                    <ActivityItem
                      key={plan.id}
                      {...item}
                      lead={<TickButton activity={plan} onToggle={onToggleDone} />}
                    />
                  );
                }
                return (
                  <MovableItem
                    key={plan.id}
                    {...item}
                    onStep={(step) => {
                      const target = days[dayIndex + step];
                      if (target) onUpdateActivity(plan.id, { date: dayKey(target) });
                    }}
                  />
                );
              })}
              {plans.length === 0 ? <li className='free'>Free day</li> : null}
            </TimelineDay>
          );
        })}
      </div>
    </DndContext>
  );
}
