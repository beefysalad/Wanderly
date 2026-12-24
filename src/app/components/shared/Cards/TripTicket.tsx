import { Calendar, MapPin } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { VibePicture } from "../Kit/art/VibePicture";
import { cssVars } from "../Kit/cssVars";
import { MorphLink } from "../Kit/MorphPicture";
import { AvatarStack } from "../UserAvatar";
import { groupPeople } from "../groupPeople";
import { fullRange, tripWhen, type TripWithGroup } from "../tripDates";
import { StatusPill } from "./StatusPill";

interface TripTicketProps {
  trip: TripWithGroup;
  today: Date;
  index: number;
  /** The list it is in, for the page transition. */
  from: string;
  past?: boolean;
  /** "/guest" for someone peeking in with a group code. */
  base?: string;
}

/** A trip as a torn ticket: its landscape on the stub, then status, place, dates and who's coming. */
export function TripTicket({ trip, today, index, from, past = false, base = "" }: TripTicketProps) {
  return (
    <MorphLink
      className={cn("tick", past && "old")}
      href={`${base}/group/${trip.groupId}/trip/${trip.id}`}
      to={`trip-${trip.id}`}
      from={from}
      picture={<VibePicture scheme={trip.group.colorScheme} />}
      style={cssVars({ i: index })}
    >
      <span className='tk'>
        <span className='tkh'>
          <StatusPill status={trip.status} />
          <em>{tripWhen(trip, today)}</em>
        </span>
        <strong>{trip.name}</strong>
        <small>
          <MapPin className='ic' />
          {trip.location || "Place to be decided"}
        </small>
        <small>
          <Calendar className='ic' />
          {fullRange(trip, today)}
        </small>
        <span className='tkf'>
          <AvatarStack people={groupPeople(trip.group)} />
          <small>{trip.group.name}</small>
        </span>
      </span>
    </MorphLink>
  );
}
