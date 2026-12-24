import { Calendar, MapPin } from "lucide-react";
import { useMemo } from "react";
import { cn } from "@/src/lib/utils";
import type { Group, Trip } from "@/src/shared/types";
import { StatusPill } from "../../../shared/Cards/StatusPill";
import { Hero } from "../../../shared/Kit/Hero";
import { RisingWords } from "../../../shared/Kit/Title";
import { AvatarStack } from "../../../shared/UserAvatar";
import { fullRange } from "../../../shared/tripDates";
import { tripPeople } from "../../../shared/tripPeople";
import { tripPicture } from "../../../shared/tripScheme";

interface TripHeroProps {
  trip: Trip;
  group: Group;
  /** You created it. */
  isMine?: boolean;
}

/** The trip's landscape with its stage, name, place, dates and who's coming. */
export function TripHero({ trip, group, isMine = false }: TripHeroProps) {
  const today = useMemo(() => new Date(), []);
  const { colorScheme, coverImage } = tripPicture(trip, group);

  return (
    <Hero scheme={colorScheme} cover={coverImage} morphId={`trip-${trip.id}`}>
      <StatusPill trip={trip} today={today} />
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
        <AvatarStack people={tripPeople(trip, group, today)} />
      </p>
    </Hero>
  );
}
