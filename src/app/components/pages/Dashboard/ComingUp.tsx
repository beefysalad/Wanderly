import { TripRow } from "../../shared/Cards/TripRow";
import type { TripWithGroup } from "../../shared/tripDates";

interface ComingUpProps {
  upcoming: TripWithGroup[];
  groupCount: number;
  tripCount: number;
  today: Date;
}

const plural = (count: number, noun: string) => `${count} ${noun}${count === 1 ? "" : "s"}`;

/** Every trip still ahead, soonest first. */
export function ComingUp({ upcoming, groupCount, tripCount, today }: ComingUpProps) {
  return (
    <div>
      <h2>Coming up</h2>
      <div className='list'>
        {upcoming.map((trip, index) => (
          <TripRow key={trip.id} trip={trip} today={today} index={index} from='home-list' />
        ))}
        {upcoming.length === 0 ? <p className='free'>Nothing planned yet.</p> : null}
      </div>
      <p className='mute tally'>
        {plural(groupCount, "group")}, {plural(tripCount, "trip")}, {upcoming.length} coming up
      </p>
    </div>
  );
}
