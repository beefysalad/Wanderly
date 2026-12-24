"use client";

import type { CSSProperties } from "react";
import { useUserCount } from "@/src/hooks/useUserCount";

/** How far sign-ups are towards the goal. The scroll fills the bar up to the real share. */
export function PromiseMeter({ goal }: { goal: number }) {
  const { data: users } = useUserCount();
  const share = Math.min((users ?? 0) / goal, 1);

  return (
    <>
      <div className='meter' style={{ "--share": share } as CSSProperties}>
        <i id='fill' />
      </div>
      {users === undefined ? null : <p>{users.toLocaleString("en-US")} signed up so far.</p>}
    </>
  );
}
