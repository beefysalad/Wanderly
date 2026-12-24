import { VibePicture } from "../Kit/art/VibePicture";
import { cssVars } from "../Kit/cssVars";
import { MorphLink } from "../Kit/MorphPicture";
import { shortRange, tripWhen, type TripWithGroup } from "../tripDates";

interface TripRowProps {
  trip: TripWithGroup;
  today: Date;
  index: number;
  /** The list it is in, for the page transition. */
  from: string;
}

/** One trip on one line: a small landscape, its name and dates, and how soon it is. */
export function TripRow({ trip, today, index, from }: TripRowProps) {
  return (
    <MorphLink
      className='trow'
      href={`/group/${trip.groupId}/trip/${trip.id}`}
      to={`trip-${trip.id}`}
      from={from}
      picture={<VibePicture scheme={trip.group.colorScheme} />}
      style={cssVars({ i: index })}
    >
      <span>
        <strong>{trip.name}</strong>
        <small>
          {shortRange(trip)}, {trip.group.name}
        </small>
      </span>
      <em>{tripWhen(trip, today)}</em>
    </MorphLink>
  );
}
