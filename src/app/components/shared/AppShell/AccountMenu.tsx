"use client";

import { ChevronsUpDown, LogOut, Pencil, ShieldCheck, User } from "lucide-react";
import { useState } from "react";
import { useSignOut } from "@/src/hooks/useSession";
import { BottomSheet } from "../Kit/BottomSheet";
import { SheetItem } from "../Kit/SheetItem";
import { UserAvatar } from "../UserAvatar";
import { signOutFailed } from "./signOutFailed";
import { useShellUser } from "./useShellUser";

/** You, at the foot of the sidebar: opens a menu with your profile and signing out. */
export function AccountMenu() {
  const { name, email, imageUrl, isAdmin } = useShellUser();
  const signOut = useSignOut();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <button
        id='account-menu'
        type='button'
        className='me'
        aria-haspopup='dialog'
        aria-label={`${name}, account menu`}
        onClick={() => setOpen(true)}
      >
        <UserAvatar name={name} colorKey={email} imageUrl={imageUrl} />
        <span className='gn'>{name}</span>
        <ChevronsUpDown className='ic' />
      </button>
      <BottomSheet open={open} onClose={close} label='Account' anchor='account-menu'>
        <h2>{name}</h2>
        <SheetItem icon={User} href='/profile' onClick={close}>
          View profile
        </SheetItem>
        <SheetItem icon={Pencil} href='/profile/edit' onClick={close}>
          Edit profile
        </SheetItem>
        {isAdmin ? (
          <SheetItem icon={ShieldCheck} href='/admin' onClick={close}>
            Admin
          </SheetItem>
        ) : null}
        <SheetItem icon={LogOut} bad onClick={() => signOut.mutate(undefined, { onError: signOutFailed })}>
          Sign out
        </SheetItem>
      </BottomSheet>
    </>
  );
}
