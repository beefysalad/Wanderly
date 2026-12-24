import { ArrowRight } from "lucide-react";
import { formatPesoTidy } from "@/src/lib/utils/money";
import type { Group, PaymentLog } from "@/src/shared/types";
import { cssVars } from "../../../shared/Kit/cssVars";
import { UserAvatar } from "../../../shared/UserAvatar";
import { getMemberAvatarFromLog } from "../paymentLogMembers";

interface PaymentHistoryProps {
  group: Group;
  paymentLogs: PaymentLog[];
  isLoading: boolean;
}

const nameOf = (person: string) => person.split("@")[0];

const paidAt = (timestamp: string) =>
  new Date(timestamp).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

/** Confirmed payments in this trip, newest first. */
export function PaymentHistory({ group, paymentLogs, isLoading }: PaymentHistoryProps) {
  if (isLoading) return <p className='mute'>Loading…</p>;
  if (paymentLogs.length === 0) return <p className='mute'>No payments yet.</p>;

  const newestFirst = [...paymentLogs].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return (
    <div className='list'>
      {newestFirst.map((log, index) => {
        const payer = nameOf(log.payer);
        const payee = nameOf(log.payee);
        return (
          <div key={log.id} className='lrow' style={cssVars({ i: index })}>
            <UserAvatar name={payer} colorKey={payer} imageUrl={getMemberAvatarFromLog(log, "payer", group)} />
            <ArrowRight className='ic' />
            <UserAvatar name={payee} colorKey={payee} imageUrl={getMemberAvatarFromLog(log, "payee", group)} />
            <span>
              <strong>
                {payer} paid {payee}
              </strong>
              <small>
                {log.expenseDescription}, {paidAt(log.timestamp)}
              </small>
            </span>
            <b>{formatPesoTidy(log.amount)}</b>
          </div>
        );
      })}
    </div>
  );
}
