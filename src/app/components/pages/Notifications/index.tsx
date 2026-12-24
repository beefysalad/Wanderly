"use client";

import { useState } from "react";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useUnreadCount,
} from "@/src/hooks/useNotifications";
import { AppShell } from "../../shared/AppShell/AppShell";
import { AlertRow } from "../../shared/Cards/AlertRow";
import { Btn } from "../../shared/Kit/Button";
import { Chips } from "../../shared/Kit/ChipField";
import { EmptyCard } from "../../shared/Kit/EmptyCard";
import { Title } from "../../shared/Kit/Title";
import LoadingState from "../../shared/LoadingState";
import { StateMessage } from "../../shared/StateMessage";
import { blockingQuery } from "../../shared/StateMessage/loadError";

const PAGE_SIZE = 20;

type Filter = "all" | "unread";

export default function NotificationsPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const [limit, setLimit] = useState(PAGE_SIZE);

  const query = useNotifications({ limit, read: filter === "unread" ? false : undefined });
  const { data, isLoading, isFetching } = query;
  const failed = blockingQuery(query);
  const unreadCount = useUnreadCount().data?.count ?? 0;
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const notifications = data?.notifications ?? [];

  return (
    <AppShell back={{ href: "/dashboard", crumb: "Alerts" }}>
      <Title
        actions={
          unreadCount > 0 ? (
            <Btn tone='line' small onClick={() => markAllRead.mutate()} disabled={markAllRead.isPending}>
              Mark all read
            </Btn>
          ) : null
        }
      >
        Alerts
      </Title>
      <Chips
        options={[
          { value: "all", label: "All" },
          { value: "unread", label: "Unread", count: unreadCount },
        ]}
        value={filter}
        onChange={(value: Filter) => {
          setFilter(value);
          setLimit(PAGE_SIZE);
        }}
      />
      {isLoading ? <LoadingState /> : null}
      {failed ? <StateMessage variant='error' query={failed} what='your alerts' /> : null}
      <div className='list'>
        {notifications.map((notification, index) => (
          <AlertRow
            key={notification.id}
            notification={notification}
            index={index % PAGE_SIZE}
            onOpen={({ id, read }) => {
              if (!read) markRead.mutate(id);
            }}
          />
        ))}
        {!isLoading && !failed && notifications.length === 0 ? (
          <EmptyCard
            scheme='indigo'
            title={filter === "unread" ? "Nothing unread" : "You're all caught up"}
            body='New payments, plans and members show up here.'
          />
        ) : null}
      </div>
      {data?.hasMore ? (
        <div className='more'>
          <Btn tone='line' onClick={() => setLimit((value) => value + PAGE_SIZE)} disabled={isFetching}>
            {isFetching ? "Loading…" : "Load more"}
          </Btn>
        </div>
      ) : null}
    </AppShell>
  );
}
