import { Check, Navigation } from "lucide-react";
import Link from "next/link";
import { formatTime12Hour } from "@/src/lib/utils/time";
import type { Activity } from "@/src/shared/types";
import { Btn } from "../../../shared/Kit/Button";
import { mapsSearchUrl } from "../tripView";
import type { NowNext } from "./nowNext";

function whereTo({ location, pickupTime, pickupLocation }: Activity): string | undefined {
  if (!pickupTime && !pickupLocation) return location;
  return ["Pickup", pickupTime && formatTime12Hour(pickupTime), pickupLocation && `at ${pickupLocation}`]
    .filter(Boolean)
    .join(" ");
}

interface NowCardsProps extends NowNext {
  hasPlans: boolean;
  activityHref: (activity: Activity) => string;
  /** Left out for a read-only viewer. */
  onDone?: (id: string) => void;
}

/** What is on right now, and what comes after it. */
export function NowCards({ now, until, next, hasPlans, activityHref, onDone }: NowCardsProps) {
  return (
    <div className='nowcards'>
      <section className='nowcard'>
        <span>{now ? `Now${until ? `, until ${formatTime12Hour(until)}` : ""}` : "Now"}</span>
        <h2>
          {now ? <Link href={activityHref(now)}>{now.title}</Link> : hasPlans ? "Nothing on right now" : "Free day"}
        </h2>
        {now?.location ? <p>{now.location}</p> : null}
        {now && (now.location || onDone) ? (
          <div className='row'>
            {now.location ? (
              <a className='btn navy s' href={mapsSearchUrl(now.location)} target='_blank' rel='noopener noreferrer'>
                <Navigation className='ic' />
                Directions
              </a>
            ) : null}
            {onDone ? (
              <Btn tone='navy' small icon={Check} onClick={() => onDone(now.id)}>
                Mark done
              </Btn>
            ) : null}
          </div>
        ) : null}
      </section>
      {next?.startTime ? (
        <Link className='nextcard' href={activityHref(next)}>
          <span>Next, {formatTime12Hour(next.startTime)}</span>
          <strong>{next.title}</strong>
          {whereTo(next) ? <small>{whereTo(next)}</small> : null}
        </Link>
      ) : null}
    </div>
  );
}
