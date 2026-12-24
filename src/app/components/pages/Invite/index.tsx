"use client";

import LoadingState from "../../shared/LoadingState";
import { InviteCard } from "./InviteCard";
import { InviteError } from "./InviteError";
import { InviteFrame } from "./InviteFrame";
import { useInviteJoin } from "./useInviteJoin";

const Invite = ({ groupCode }: { groupCode: string }) => {
  const { error, joining } = useInviteJoin(groupCode);

  return (
    <InviteFrame>
      {joining ? (
        <div className='bg-slate-900/50 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/5 p-8 max-w-md'>
          <LoadingState />
        </div>
      ) : error ? (
        <InviteError message={error} />
      ) : (
        <InviteCard groupCode={groupCode} />
      )}
    </InviteFrame>
  );
};

export default Invite;
