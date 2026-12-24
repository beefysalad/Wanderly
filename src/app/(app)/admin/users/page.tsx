"use client";

import { useState } from "react";
import { AppShell } from "@/src/app/components/shared/AppShell/AppShell";
import { Field } from "@/src/app/components/shared/Kit/Field";
import { Title } from "@/src/app/components/shared/Kit/Title";
import LoadingState from "@/src/app/components/shared/LoadingState";
import { UserList } from "../components/UserList";
import { useAdminUsers } from "./useAdminUsers";
import { filterUsers } from "./userListHelpers";

/** Everyone with an account, with search. */
export default function UserManagementPage() {
  const [search, setSearch] = useState("");
  const { users, loading, deletingId, stats, handleDeleteUser } = useAdminUsers();

  return (
    <AppShell back={{ href: "/admin", crumb: "Users" }}>
      <Title>Users</Title>
      <div className='roomy'>
        <p className='lead'>
          {stats.total} in all, {stats.newToday} new today.
        </p>
        <Field
          label='Search'
          type='search'
          placeholder='Name or email'
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        {loading ? (
          <LoadingState />
        ) : (
          <UserList detailed users={filterUsers(users, search)} deletingId={deletingId} onDelete={handleDeleteUser} />
        )}
      </div>
    </AppShell>
  );
}
