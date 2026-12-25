"use client";

import { LogOut, Pencil, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useCurrentUser } from "@/src/hooks/useCurrentUser";
import { useGroups } from "@/src/hooks/useGroups";
import { useCurrentUserDB } from "@/src/hooks/useProfile";
import { useNow } from "@/src/hooks/useNow";
import { useSignOut } from "@/src/hooks/useSession";
import { AppShell } from "../../shared/AppShell/AppShell";
import { signOutFailed } from "../../shared/AppShell/signOutFailed";
import { TripRow } from "../../shared/Cards/TripRow";
import { AnimatedNumber } from "../../shared/Kit/AnimatedNumber";
import { Btn, BtnLink } from "../../shared/Kit/Button";
import { ConfirmSheet } from "../../shared/Kit/ConfirmSheet";
import { cssVars } from "../../shared/Kit/cssVars";
import { Hero } from "../../shared/Kit/Hero";
import { RisingWords } from "../../shared/Kit/Title";
import LoadingState from "../../shared/LoadingState";
import { StateMessage } from "../../shared/StateMessage";
import { blockingQuery } from "../../shared/StateMessage/loadError";
import { UserAvatar } from "../../shared/UserAvatar";
import { allTrips, pastTrips, upcomingTrips } from "../../shared/tripDates";
import { parseProfileBio } from "../Dashboard/OnboardingWizard/onboardingProfile";

const RECENT_TRIPS = 3;

/** You: photo, intro, a few numbers, how you travel and your latest trips. */
export default function ProfileComponent() {
  const { user } = useCurrentUser();
  const profileQuery = useCurrentUserDB();
  const { data: record } = profileQuery;
  const { data: groupsData, isLoading: loadingGroups } = useGroups();
  const signOut = useSignOut();
  const [signingOut, setSigningOut] = useState(false);
  const today = useNow();
  const trips = useMemo(() => allTrips(groupsData?.groups ?? []), [groupsData]);
  const recent = useMemo(
    () => [...pastTrips(trips, today), ...upcomingTrips(trips, today)].slice(0, RECENT_TRIPS),
    [trips, today],
  );

  const failed = blockingQuery(profileQuery);
  if (failed || profileQuery.isLoading || loadingGroups) {
    return (
      <AppShell>
        {failed ? <StateMessage variant='error' query={failed} what='your profile' /> : <LoadingState />}
      </AppShell>
    );
  }

  const name: string = record?.name || user?.name || user?.email?.split("@")[0] || "Traveler";
  const { about, bucketList, crew } = parseProfileBio(record?.bio);
  const since = record?.createdAt ? new Date(record.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" }) : null;

  return (
    <AppShell
      bodyClass='flush'
      hero={
        <Hero scheme='cyan'>
          <UserAvatar
            name={name}
            colorKey={user?.email ?? undefined}
            imageUrl={record?.imageUrl || user?.image}
            size='xxl'
          />
          <h1 className='big md' aria-label={name}>
            <RisingWords text={name} />
          </h1>
          {about ? <p>{about}</p> : null}
        </Hero>
      }
    >
      <div className='split2'>
        <div className='field f-deep' style={cssVars({ i: 0 })}>
          <span>Groups</span>
          <b>
            <AnimatedNumber id='profile-groups' value={groupsData?.groups?.length ?? 0} />
          </b>
        </div>
        <div className='field f-deep' style={cssVars({ i: 1 })}>
          <span>Trips</span>
          <b>
            <AnimatedNumber id='profile-trips' value={trips.length} />
          </b>
        </div>
        <div className='field f-amber' style={cssVars({ i: 2 })}>
          <span>Top of the bucket list</span>
          <b className='sm'>{bucketList ?? "Not set yet"}</b>
        </div>
      </div>
      <div className='sec two'>
        <div>
          <h2>Travel style</h2>
          <p className='lead'>{record?.travelStyle || "Not set yet"}</p>
          <p className='mute'>
            {crew ? `Usual crew: ${crew}. ` : ""}
            {since ? `With Wanderly since ${since}` : ""}
          </p>
          <div className='row'>
            <BtnLink href='/profile/edit' icon={Pencil}>
              Edit profile
            </BtnLink>
            <Btn tone='line' icon={LogOut} onClick={() => setSigningOut(true)}>
              Sign out
            </Btn>
          </div>
        </div>
        <div>
          <div className='sh'>
            <h2>Recent journeys</h2>
            <Link className='lnk' href='/trips'>
              See all
            </Link>
          </div>
          <div className='list'>
            {recent.map((trip, index) => (
              <TripRow key={trip.id} trip={trip} today={today} index={index} from='profile' />
            ))}
            {recent.length === 0 ? <p className='free'>No trips yet.</p> : null}
          </div>
        </div>
      </div>
      {record?.isAdmin ? (
        <Link className='addrow' href='/admin'>
          <ShieldCheck className='ic' />
          Open admin (only admins see this)
        </Link>
      ) : null}
      <ConfirmSheet
        open={signingOut}
        title='Sign out?'
        body="You'll need to sign in again to get back in."
        cancelLabel='Stay'
        confirmLabel='Sign out'
        tone='sun'
        onConfirm={() => signOut.mutate(undefined, { onError: signOutFailed })}
        onClose={() => setSigningOut(false)}
      />
    </AppShell>
  );
}
