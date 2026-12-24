"use client";

import Link from "next/link";
import { AnimatedNumber } from "../../shared/Kit/AnimatedNumber";
import { Hero } from "../../shared/Kit/Hero";
import { setTapped, useIsTapped } from "../../shared/Kit/morph";
import { RisingWords } from "../../shared/Kit/Title";
import { AvatarStack } from "../../shared/UserAvatar";
import { daysToGo, shortRange, tripWhen, type Dated, type TripWithGroup } from "../../shared/tripDates";
import { tripPeople } from "../../shared/tripPeople";
import { tripPicture } from "../../shared/tripScheme";

/** The trip that is on now or next, filling the top of the home page. */
export function NextTripHero({ trip, firstName, today }: { trip: Dated<TripWithGroup>; firstName: string; today: Date }) {
  const target = `trip-${trip.id}`;
  const key = `home-hero:${target}`;
  const tapped = useIsTapped(key);
  const { colorScheme, coverImage } = tripPicture(trip, trip.group);
  const days = daysToGo(trip, today);

  return (
    <Link
      className='hlink'
      href={`/group/${trip.groupId}/trip/${trip.id}`}
      aria-label={`Open ${trip.name}`}
      onClick={() => setTapped(key)}
    >
      <Hero
        scheme={colorScheme}
        cover={coverImage}
        morphId={tapped ? target : undefined}
        className='tall'
      >
        <p className='hi'>Hi {firstName}. Next up:</p>
        <h1 className='big'>
          <RisingWords text={trip.name} />
        </h1>
        <div className='hrow'>
          <span className='count'>
            {days > 0 ? (
              <>
                <b>
                  <AnimatedNumber id={`countdown:${trip.id}`} value={days} />
                </b>{" "}
                {days === 1 ? "day" : "days"} to go
              </>
            ) : (
              <b>{tripWhen(trip, today)}</b>
            )}
          </span>
          <span className='hmeta'>
            {shortRange(trip)}
            <AvatarStack people={tripPeople(trip, trip.group, today)} />
          </span>
        </div>
      </Hero>
    </Link>
  );
}
