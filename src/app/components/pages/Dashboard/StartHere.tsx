import Link from "next/link";
import { DEMO_GROUP_CODE } from "@/src/app/api/groups/demoTrip";
import type { Group } from "@/src/shared/types";
import { BtnLink } from "../../shared/Kit/Button";
import { EmptyCard } from "../../shared/Kit/EmptyCard";
import { Title } from "../../shared/Kit/Title";

/** The home page before there is a trip to show: make a group, join one, or plan a trip in the one you have. */
export function StartHere({ newestGroup }: { newestGroup?: Group }) {
  return (
    <>
      <Title>Start your first trip</Title>
      {newestGroup ? (
        <EmptyCard
          scheme='cyan'
          title='Nothing planned yet'
          body={`Pick some dates and everyone in ${newestGroup.name} can start adding plans.`}
        >
          <BtnLink href={`/group/${newestGroup.id}/trips/create`}>Plan a trip</BtnLink>
          <BtnLink href='/group/create' tone='line'>
            Create group
          </BtnLink>
        </EmptyCard>
      ) : (
        <EmptyCard
          scheme='cyan'
          title='Nothing planned yet'
          body='Make a group for your people, or join theirs with a six-character code.'
        >
          <BtnLink href='/group/create'>Create group</BtnLink>
          <BtnLink href='/group/join' tone='line'>
            Join with code
          </BtnLink>
          <Link className='lnk' href={`/guest/join?code=${DEMO_GROUP_CODE}`}>
            Look at a demo trip first
          </Link>
        </EmptyCard>
      )}
    </>
  );
}
