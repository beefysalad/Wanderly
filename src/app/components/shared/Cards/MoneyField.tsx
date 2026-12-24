import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/src/lib/utils";
import { formatPesoTidy } from "@/src/lib/utils/money";
import { AnimatedNumber } from "../Kit/AnimatedNumber";
import { cssVars } from "../Kit/cssVars";

interface MoneyFieldProps {
  /** Names the number across pages, so it counts on from the value last shown. */
  id: string;
  label: string;
  amount: number;
  tone: "f-orange" | "f-paper" | "f-deep";
  note?: ReactNode;
  href?: string;
  index: number;
}

/** A peso amount filling a flat field of colour. Longer amounts are set smaller so they never get cut off. */
export function MoneyField({ id, label, amount, tone, note, href, index }: MoneyFieldProps) {
  const props = { className: cn("field", tone), style: cssVars({ i: index }) };
  const content = (
    <>
      <span>{label}</span>
      <b className={formatPesoTidy(amount).length > 7 ? "long" : undefined}>
        <AnimatedNumber id={id} value={amount} format={formatPesoTidy} />
      </b>
      {note ? <small>{note}</small> : null}
    </>
  );

  return href ? (
    <Link href={href} {...props}>
      {content}
    </Link>
  ) : (
    <div {...props}>{content}</div>
  );
}
