import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/src/lib/utils";

interface Look {
  tone?: "sun" | "line" | "navy" | "red" | "green";
  small?: boolean;
  icon?: LucideIcon;
}

const look = ({ tone = "sun", small }: Look, className?: string) => cn("btn", tone, small && "s", className);

/** A pill button. */
export function Btn({ tone, small, icon: Icon, className, children, ...props }: Look & ComponentProps<"button">) {
  return (
    <button type='button' className={look({ tone, small }, className)} {...props}>
      {Icon ? <Icon className='ic' /> : null}
      {children}
    </button>
  );
}

/** The same pill, leading to another page. */
export function BtnLink({ tone, small, icon: Icon, className, children, ...props }: Look & ComponentProps<typeof Link>) {
  return (
    <Link className={look({ tone, small }, className)} {...props}>
      {Icon ? <Icon className='ic' /> : null}
      {children}
    </Link>
  );
}
