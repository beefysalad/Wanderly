import type { Group } from "@/src/shared/types";
import { CoverScene } from "../../../shared/Kit/art/GroupPicture";
import { MorphTarget } from "../../../shared/Kit/MorphPicture";
import { fullRange, type Dated } from "../../../shared/tripDates";
import { tripPeople } from "../../../shared/tripPeople";
import { tripPicture } from "../../../shared/tripScheme";
import { AvatarStack } from "../../../shared/UserAvatar";
import { recapLines } from "../recapImage/content";
import type { RecapStats } from "./recapStats";

interface RecapCardProps {
  trip: Dated;
  group: Group;
  now: Date;
  stats: RecapStats;
  /** Expenses haven't arrived, so the money isn't known yet. */
  loading: boolean;
}

/** The finished trip on one card. It stands in for the page's hero. */
export function RecapCard({ trip, group, now, stats, loading }: RecapCardProps) {
  const { colorScheme, coverImage } = tripPicture(trip, group);

  return (
    <section className='recap'>
      <MorphTarget id={`trip-${trip.id}`}>
        <CoverScene scheme={colorScheme} cover={coverImage} />
      </MorphTarget>
      <div className='shade' />
      <span className='wrapped'>Wrapped</span>
      <div className='rtxt'>
        <p>{group.name} went to</p>
        <h1>{trip.name}</h1>
        <p>{fullRange(trip, now)}</p>
        <div className='sums'>
          {recapLines(stats, true).map(({ value, label }) => (
            <div key={label}>
              <b>{value}</b>
              <span>{label}</span>
            </div>
          ))}
          {loading ? (
            <div className='sk' role='status'>
              <span className='vh'>Loading what was spent</span>
              <i />
            </div>
          ) : null}
        </div>
        <AvatarStack people={tripPeople(trip, group, now)} />
      </div>
    </section>
  );
}
