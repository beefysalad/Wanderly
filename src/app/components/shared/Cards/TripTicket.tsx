import { Calendar, MapPin } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { GroupPicture } from "../Kit/art/GroupPicture";
import { cssVars } from "../Kit/cssVars";
import { MorphLink } from "../Kit/MorphPicture";
import { AvatarStack } from "../UserAvatar";
import { fullRange, tripWhen, type TripWithGroup } from "../tripDates";
import { tripPeople } from "../tripPeople";
import { answeredCount, tripStage } from "../tripStage";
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

/** A trip as a torn ticket: its landscape on the stub, then stage, place, dates and who's coming. */
export function TripTicket({ trip, today, index, from, past = false, base = "" }: TripTicketProps) {
  const { answered, total } = answeredCount(trip, trip.group);

  return (
    <MorphLink
      className={cn("tick", past && "old")}
      href={`${base}/group/${trip.groupId}/trip/${trip.id}`}
      to={`trip-${trip.id}`}
      from={from}
      picture={<GroupPicture group={trip.group} />}
      style={cssVars({ i: index })}
    >
      <span className='tk'>
        <span className='tkh'>
          <StatusPill trip={trip} today={today} />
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
          <AvatarStack people={tripPeople(trip, trip.group, today)} />
          <small>
            {trip.group.name}
            {tripStage(trip, today) === "deciding" ? `, ${answered} of ${total} answered` : ""}
          </small>
        </span>
      </span>
    </MorphLink>
  );
}
