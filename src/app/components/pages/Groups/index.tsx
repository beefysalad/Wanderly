"use client";

import { Plus } from "lucide-react";
import { useMemo } from "react";
import { useGroups } from "@/src/hooks/useGroups";
import { useNow } from "@/src/hooks/useNow";
import { AppShell } from "../../shared/AppShell/AppShell";
import { newestFirst } from "../../shared/AppShell/groupOrder";
import { GroupCard } from "../../shared/Cards/GroupCard";
import { BtnLink } from "../../shared/Kit/Button";
import { EmptyCard } from "../../shared/Kit/EmptyCard";
import { Title } from "../../shared/Kit/Title";
import LoadingState from "../../shared/LoadingState";
import { StateMessage } from "../../shared/StateMessage";
import { blockingQuery } from "../../shared/StateMessage/loadError";

const GroupsComponent = () => {
  const groupsQuery = useGroups();
  const { data, isLoading } = groupsQuery;
  const failed = blockingQuery(groupsQuery);
  const today = useNow();
  const groups = useMemo(() => newestFirst(data?.groups ?? []), [data]);
  const empty = !isLoading && !failed && groups.length === 0;

  return (
    <AppShell>
      <Title
        actions={
          empty ? undefined : (
            <div className='row'>
              <BtnLink href='/group/create' icon={Plus} small>
                Create group
              </BtnLink>
              <BtnLink href='/group/join' tone='line' small>
                Join with code
              </BtnLink>
            </div>
          )
        }
      >
        Groups
      </Title>
      {isLoading ? <LoadingState /> : null}
      {failed ? <StateMessage variant='error' query={failed} what='your groups' /> : null}
      {empty ? (
        <EmptyCard
          scheme='blue'
          title='No groups yet'
          body='Create one to start planning, or ask a friend for their invite code.'
        >
          <BtnLink href='/group/create'>Create group</BtnLink>
          <BtnLink href='/group/join' tone='line'>
            Join with code
          </BtnLink>
        </EmptyCard>
      ) : null}
      <div className='stackg'>
        {groups.map((group, index) => (
          <GroupCard key={group.id} group={group} today={today} index={index} from='groups' />
        ))}
      </div>
    </AppShell>
  );
};

export default GroupsComponent;
