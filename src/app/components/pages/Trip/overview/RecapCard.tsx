import { formatPeso } from "@/src/lib/utils/money";
import type { Group } from "@/src/shared/types";
import { CoverScene } from "../../../shared/Kit/art/GroupPicture";
import { MorphTarget } from "../../../shared/Kit/MorphPicture";
import { fullRange, type Dated } from "../../../shared/tripDates";
import { tripPeople } from "../../../shared/tripPeople";
import { tripPicture } from "../../../shared/tripScheme";
import { AvatarStack } from "../../../shared/UserAvatar";
import type { RecapStats } from "./recapStats";

interface RecapCardProps {
  trip: Dated;
  group: Group;
  now: Date;
  stats: RecapStats;
  /** Expenses haven't arrived, so the money isn't known yet. */
  loading: boolean;
}

function Sum({ value, label }: { value: string | number; label: string }) {
  return (
    <div>
      <b>{value}</b>
      <span>{label}</span>
    </div>
  );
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
          <Sum value={stats.days} label={stats.days === 1 ? "day" : "days"} />
          <Sum value={stats.people} label={stats.people === 1 ? "person made it" : "people made it"} />
          {loading ? (
            <div className='sk' role='status'>
              <span className='vh'>Loading what was spent</span>
              <i />
            </div>
          ) : null}
          {stats.total > 0 ? <Sum value={formatPeso(stats.total)} label='spent together' /> : null}
          {stats.average !== null ? <Sum value={formatPeso(stats.average)} label='average each' /> : null}
        </div>
        <AvatarStack people={tripPeople(trip, group, now)} />
      </div>
    </section>
  );
}
