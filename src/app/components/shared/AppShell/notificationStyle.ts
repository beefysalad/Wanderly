import { Check, Compass, Receipt, Ticket, Users, Wallet, type LucideIcon } from "lucide-react";
import type { NotificationKind } from "./notificationMeta";

export const KIND_STYLE: Record<NotificationKind, { icon: LucideIcon; color: string }> = {
  pay: { icon: Wallet, color: "#fbbf24" },
  ok: { icon: Check, color: "#34d399" },
  exp: { icon: Receipt, color: "#fb923c" },
  join: { icon: Users, color: "#38bdf8" },
  act: { icon: Ticket, color: "#a78bfa" },
  trip: { icon: Compass, color: "#fbbf24" },
};
