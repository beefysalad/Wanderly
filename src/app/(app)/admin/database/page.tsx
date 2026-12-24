"use client";

import { RefreshCw } from "lucide-react";
import { AppShell } from "@/src/app/components/shared/AppShell/AppShell";
import { AnimatedNumber } from "@/src/app/components/shared/Kit/AnimatedNumber";
import { Btn } from "@/src/app/components/shared/Kit/Button";
import { cssVars } from "@/src/app/components/shared/Kit/cssVars";
import { Title } from "@/src/app/components/shared/Kit/Title";
import LoadingState from "@/src/app/components/shared/LoadingState";
import { UsageField } from "../components/UsageField";
import { useDbStats, type DBStats } from "./useDbStats";

const COUNTS: { key: keyof DBStats; label: string }[] = [
  { key: "users", label: "Users" },
  { key: "groups", label: "Groups" },
  { key: "trips", label: "Trips" },
  { key: "activities", label: "Activities" },
  { key: "expenses", label: "Expenses" },
  { key: "budgets", label: "Budgets" },
  { key: "notifications", label: "Notifications" },
  { key: "reviews", label: "Reviews" },
];

/** How many of each thing are stored, and how much space they take. */
export default function DatabasePage() {
  const { loading, stats, usage, fetchStats } = useDbStats();
  const images = usage?.cloudinary;

  return (
    <AppShell back={{ href: "/admin", crumb: "Database" }}>
      <Title
        actions={
          <Btn small tone='line' icon={RefreshCw} disabled={loading} onClick={fetchStats}>
            {loading ? "Counting…" : "Refresh"}
          </Btn>
        }
      >
        Database
      </Title>
      {loading && !stats ? <LoadingState /> : null}
      {stats ? (
        <div className='split2'>
          {COUNTS.map(({ key, label }, index) => (
            <div key={key} className='field f-deep' style={cssVars({ i: index })}>
              <span>{label}</span>
              <b>
                <AnimatedNumber id={`db-${key}`} value={stats[key]} />
              </b>
            </div>
          ))}
        </div>
      ) : null}
      {usage ? (
        <section className='sec'>
          <h2>Space used</h2>
          <div className='split2'>
            <UsageField id='admin-db' label='Database' bytes={usage.database.sizeBytes} index={0} />
            {images ? (
              <>
                <UsageField
                  id='admin-images'
                  label='Image storage'
                  bytes={images.storage.used}
                  limit={images.storage.limit}
                  percent={images.storage.usedPercent}
                  index={1}
                />
                <UsageField
                  id='admin-bandwidth'
                  label='Image bandwidth'
                  bytes={images.bandwidth.used}
                  limit={images.bandwidth.limit}
                  percent={images.bandwidth.usedPercent}
                  index={2}
                />
              </>
            ) : null}
          </div>
          <p className='mute tally'>
            {images ? `Images are on Cloudinary's ${images.plan} plan.` : "Cloudinary's numbers aren't available."}
          </p>
        </section>
      ) : null}
    </AppShell>
  );
}
