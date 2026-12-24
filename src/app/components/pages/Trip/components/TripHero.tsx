import { Calendar, ChevronRight, MapPin } from "lucide-react";
import { useMemo } from "react";
import { cn } from "@/src/lib/utils";
import { getTripStatus } from "@/src/lib/utils/tripStatus";
import type { Group, Trip } from "@/src/shared/types";
import { StatusPill } from "../../../shared/Cards/StatusPill";
import { Hero } from "../../../shared/Kit/Hero";
import { RisingWords } from "../../../shared/Kit/Title";
import { AvatarStack } from "../../../shared/UserAvatar";
import { groupPeople } from "../../../shared/groupPeople";
import { fullRange } from "../../../shared/tripDates";

interface TripHeroProps {
  trip: Trip;
  group: Group;
  /** You created it. */
  isMine?: boolean;
  /** Left out for a read-only viewer; the status is then a plain pill. */
  onChangeStatus?: () => void;
}

/** The trip's landscape with its status, name, place, dates and who's coming. */
export function TripHero({ trip, group, isMine = false, onChangeStatus }: TripHeroProps) {
  const status = getTripStatus(trip.status);
  const today = useMemo(() => new Date(), []);

  return (
    <Hero scheme={group.colorScheme} cover={group.coverImage} morphId={`trip-${trip.id}`}>
      {onChangeStatus ? (
        <button
          id='trip-status'
          type='button'
          aria-haspopup='dialog'
          className={cn("pill", `s-${status.key}`)}
          onClick={onChangeStatus}
          aria-label={`${status.label}, change status`}
        >
          {status.label}
          <ChevronRight className='ic' />
        </button>
      ) : (
        <StatusPill status={trip.status} />
      )}
      <h1 className={cn("big", trip.name.length > 14 && "md")}>
        <RisingWords text={trip.name} />
      </h1>
      <p className='hmeta'>
        <MapPin className='ic' />
        {trip.location || "Place to be decided"}
      </p>
      <p className='hmeta'>
        <Calendar className='ic' />
        {fullRange(trip, today)}
        {trip.createdBy ? `, by ${isMine ? "you" : trip.createdBy}` : ""}
        <AvatarStack people={groupPeople(group)} />
      </p>
    </Hero>
  );
}
