"use client";

import { SoloPage } from "../../shared/AppShell/SoloPage";
import { BtnLink } from "../../shared/Kit/Button";
import { EmptyCard } from "../../shared/Kit/EmptyCard";
import LoadingState from "../../shared/LoadingState";
import { InviteCard } from "./InviteCard";
import { useInviteJoin } from "./useInviteJoin";

const Invite = ({ groupCode }: { groupCode: string }) => {
  const { error, joining } = useInviteJoin(groupCode);

  if (joining) {
    return (
      <SoloPage>
        <div className='body'>
          <LoadingState />
        </div>
      </SoloPage>
    );
  }

  return (
    <SoloPage>
      <div className='joinp inv'>
        {error ? (
          <EmptyCard scheme='red' title="This invite didn't work" body={error} role='alert'>
            <BtnLink href='/dashboard'>Go to the dashboard</BtnLink>
          </EmptyCard>
        ) : (
          <InviteCard groupCode={groupCode} />
        )}
      </div>
    </SoloPage>
  );
};

export default Invite;
