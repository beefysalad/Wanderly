"use client";

import Link from "next/link";
import { AppShell } from "@/src/app/components/shared/AppShell/AppShell";
import { AnimatedNumber } from "@/src/app/components/shared/Kit/AnimatedNumber";
import { cssVars } from "@/src/app/components/shared/Kit/cssVars";
import { Title } from "@/src/app/components/shared/Kit/Title";
import LoadingState from "@/src/app/components/shared/LoadingState";
import { AnnouncementForm } from "./components/AnnouncementForm";
import { MaintenanceSwitch } from "./components/MaintenanceSwitch";
import { UsageField } from "./components/UsageField";
import { UserList } from "./components/UserList";
import { useConfigList } from "./config/useConfigList";
import { useDbStats } from "./database/useDbStats";
import { useAdminUsers } from "./users/useAdminUsers";

const NEWEST = 5;

/** Admin at a glance: numbers, maintenance mode, the newest people, and the announcement. */
export default function AdminPage() {
  const { users, loading: loadingUsers, deletingId, stats, handleDeleteUser } = useAdminUsers();
  const { usage, loading: loadingUsage } = useDbStats();
  const { configs, loading: loadingConfigs, savingKey, handleUpdateConfig } = useConfigList();
  const loading = loadingUsers || loadingUsage || loadingConfigs;
  const images = usage?.cloudinary?.storage;

  return (
    <AppShell back={{ href: "/profile", crumb: "Admin" }}>
      <Title>Admin</Title>
      {loading ? (
        <LoadingState />
      ) : (
        <>
          <div className='split2'>
            <div className='field f-deep' style={cssVars({ i: 0 })}>
              <span>Users</span>
              <b>
                <AnimatedNumber id='admin-users' value={stats.total} />
              </b>
              <small>{stats.newToday} new today</small>
            </div>
            <UsageField id='admin-db' label='Database' bytes={usage?.database.sizeBytes} index={1} />
            <UsageField
              id='admin-images'
              label='Image storage'
              bytes={images?.used}
              limit={images?.limit}
              percent={images?.usedPercent}
              index={2}
            />
          </div>
          <MaintenanceSwitch configs={configs} savingKey={savingKey} onUpdate={handleUpdateConfig} />
          <div className='sec two'>
            <div>
              <div className='sh'>
                <h2>Users</h2>
                <Link className='lnk' href='/admin/users'>
                  See all
                </Link>
              </div>
              <UserList users={users.slice(0, NEWEST)} deletingId={deletingId} onDelete={handleDeleteUser} />
            </div>
            <div>
              <h2>What&apos;s new</h2>
              <AnnouncementForm />
            </div>
          </div>
          <Link className='addrow' href='/admin/database'>
            Database details
          </Link>
          <Link className='addrow' href='/admin/config'>
            All settings
          </Link>
        </>
      )}
    </AppShell>
  );
}
