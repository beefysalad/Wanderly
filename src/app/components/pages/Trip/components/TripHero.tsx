import { Calendar, MapPin } from "lucide-react";
import { cn } from "@/src/lib/utils";
import type { Group, Trip } from "@/src/shared/types";
import { StatusPill } from "../../../shared/Cards/StatusPill";
import { AnimatedNumber } from "../../../shared/Kit/AnimatedNumber";
import { Hero } from "../../../shared/Kit/Hero";
import { RisingWords } from "../../../shared/Kit/Title";
import { AvatarStack } from "../../../shared/UserAvatar";
import { daysToGo, fullRange, hasDates, tripWhen } from "../../../shared/tripDates";
import { tripPeople } from "../../../shared/tripPeople";
import { tripPicture } from "../../../shared/tripScheme";
import type { TripView } from "../useTripView";

interface TripHeroProps {
  trip: Trip;
  group: Group;
  view: TripView;
  /** You created it. */
  isMine?: boolean;
}

/** The trip's landscape with its stage, name, place and dates; then the countdown, or which day it is. */
export function TripHero({ trip, group, view, isMine = false }: TripHeroProps) {
  const { now, stage } = view;
  const { colorScheme, coverImage } = tripPicture(trip, group);
  // Someone without a name comes as their email, which guests see this page without.
  const creator = trip.createdBy?.split("@")[0];
  const people = <AvatarStack people={tripPeople(trip, group, now)} />;
  const days = hasDates(trip) ? daysToGo(trip, now) : 0;

  return (
    <Hero
      scheme={colorScheme}
      cover={coverImage}
      morphId={`trip-${trip.id}`}
      className={cn(stage === "live" && "low")}
    >
      <StatusPill trip={trip} today={now} />
      <h1 className={cn("big", trip.name.length > 14 && "md")}>
        <RisingWords text={trip.name} />
      </h1>
      {stage === "live" ? (
        <p className='hmeta'>
          {tripWhen(trip, now)}, {now.toLocaleDateString("en-US", { weekday: "long" })}
          {people}
        </p>
      ) : (
        <>
          <p className='hmeta'>
            <MapPin className='ic' />
            {trip.location || "Place to be decided"}
          </p>
          <p className='hmeta'>
            <Calendar className='ic' />
            {fullRange(trip, now)}
            {creator && stage !== "locked" ? `, by ${isMine ? "you" : creator}` : ""}
            {stage === "locked" ? null : people}
          </p>
        </>
      )}
      {stage === "locked" ? (
        <div className='hrow'>
          <span className='count'>
            <b>
              <AnimatedNumber id={`countdown:${trip.id}`} value={days} />
            </b>{" "}
            {days === 1 ? "day" : "days"} to go
          </span>
          {people}
        </div>
      ) : null}
    </Hero>
  );
}
