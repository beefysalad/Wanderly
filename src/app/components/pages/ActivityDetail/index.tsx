import { cn } from "@/src/lib/utils";
import { formatTime12Hour } from "@/src/lib/utils/time";
import type { Activity, Expense, Group } from "@/src/shared/types";
import { cssVars } from "../../shared/Kit/cssVars";
import { Slab } from "../../shared/Kit/Hero";
import { RisingWords } from "../../shared/Kit/Title";
import { ExpenseRow } from "../Expenses/components/ExpenseRow";
import { activityKind } from "../Trip/activityKind";
import { mapsSearchUrl } from "../Trip/tripView";

const timeRange = ({ startTime, endTime }: Activity) => {
  if (startTime && endTime) return `${formatTime12Hour(startTime)} to ${formatTime12Hour(endTime)}`;
  if (startTime) return formatTime12Hour(startTime);
  if (endTime) return `Until ${formatTime12Hour(endTime)}`;
  return "Any time";
};

/** The top of an activity page: the day, what it is and when, on the colour of its kind. */
export function ActivitySlab({ activity }: { activity: Activity }) {
  const { icon, color, light } = activityKind(activity);
  const day = new Date(activity.date).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  return (
    <Slab color={color} icon={icon} light={light}>
      <p>{day}</p>
      <h1 className={cn("big md", activity.title.length > 28 && "sm")}>
        <RisingWords text={activity.title} />
      </h1>
      <p className='tm'>{timeRange(activity)}</p>
    </Slab>
  );
}

/** From where to where, with the way of getting there running along the line between them. */
function Route({ activity }: { activity: Activity }) {
  const { transportationMode, pickupLocation, pickupTime, dropoffLocation } = activity;
  if (!pickupLocation && !pickupTime && !dropoffLocation) return null;
  const { icon: Icon } = activityKind(activity);
  const isFlight = transportationMode === "plane";

  return (
    <div className='route'>
      <div>
        <small>{isFlight ? "Departure" : "Pickup"}</small>
        <b>{pickupLocation || "Not set"}</b>
        {pickupTime ? <small>{formatTime12Hour(pickupTime)}</small> : null}
      </div>
      <span className='rl' role='img' aria-label={transportationMode ? `By ${transportationMode}` : "To"}>
        <i>
          <Icon className='ic' />
        </i>
      </span>
      <div>
        <small>{isFlight ? "Arrival" : "Dropoff"}</small>
        <b>{dropoffLocation || "Not set"}</b>
      </div>
    </div>
  );
}

interface ActivityBodyProps {
  activity: Activity;
  group: Pick<Group, "memberNames" | "memberMetadata">;
  expenses: Expense[];
  /** Empty for a guest. */
  userEmail: string;
  expenseHref: (expense: Expense) => string;
}

/** The route, the place, the notes and the expenses linked to an activity. */
export function ActivityBody({ activity, group, expenses, userEmail, expenseHref }: ActivityBodyProps) {
  const linked = expenses.filter((expense) => expense.activityId === activity.id);

  return (
    <>
      <Route activity={activity} />
      <div className='split2 g'>
        {activity.location ? (
          <a
            className='field f-deep'
            href={mapsSearchUrl(activity.location)}
            target='_blank'
            rel='noopener noreferrer'
            style={cssVars({ i: 0 })}
          >
            <span>Place</span>
            <b className='sm'>{activity.location}</b>
            <small>Open in Google Maps</small>
          </a>
        ) : null}
        <div className='field f-deep' style={cssVars({ i: 1 })}>
          <span>Notes</span>
          <p className='notes'>{activity.notes || "No notes added yet."}</p>
        </div>
      </div>
      <div className='sec'>
        <h2>Linked expenses</h2>
        {linked.length === 0 ? (
          <p className='mute'>No expenses linked to this activity.</p>
        ) : (
          <div className='list'>
            {linked.map((expense, index) => (
              <ExpenseRow
                key={expense.id}
                expense={expense}
                group={group}
                userEmail={userEmail}
                index={index}
                href={expenseHref(expense)}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
