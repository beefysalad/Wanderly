import { useState } from "react";
import { Trash2 } from "lucide-react";
import { ConfirmSheet } from "@/src/app/components/shared/Kit/ConfirmSheet";
import { cssVars } from "@/src/app/components/shared/Kit/cssVars";
import { UserAvatar } from "@/src/app/components/shared/UserAvatar";
import type { AdminUserSummary } from "@/src/shared/types";
import { userLine } from "../users/userListHelpers";

interface UserListProps {
  users: AdminUserSummary[];
  /** Also show what each person has and when they were last here. */
  detailed?: boolean;
  deletingId: string | null;
  onDelete: (userId: string) => Promise<void>;
}

/** Accounts with a delete button each, and the question before deleting one. */
export function UserList({ users, detailed = false, deletingId, onDelete }: UserListProps) {
  const [asking, setAsking] = useState<AdminUserSummary | null>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className='list'>
        {users.map((user, index) => (
          <div key={user.id} className='orow' style={cssVars({ i: Math.min(index, 8) })}>
            <UserAvatar name={user.name} colorKey={user.email} imageUrl={user.imageUrl} />
            <span>
              <strong>{user.name}</strong>
              <small>{user.email}</small>
              {detailed ? <small>{userLine(user, new Date())}</small> : null}
            </span>
            <button
              type='button'
              className='rnd'
              aria-label={`Delete ${user.name}`}
              disabled={deletingId !== null}
              onClick={() => {
                setAsking(user);
                setOpen(true);
              }}
            >
              <Trash2 className='ic' />
            </button>
          </div>
        ))}
        {users.length === 0 ? <p className='free'>Nobody by that name.</p> : null}
      </div>
      <ConfirmSheet
        open={open}
        title={`Delete ${asking?.name ?? "this person"}?`}
        body="Their account goes away, and that can't be undone. Expenses they shared stay, with their name on them. Groups they own pass to the longest-standing member, and groups nobody else is in are deleted."
        confirmLabel='Delete account'
        busy={deletingId !== null}
        onConfirm={async () => {
          if (asking) await onDelete(asking.id);
          setOpen(false);
        }}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
