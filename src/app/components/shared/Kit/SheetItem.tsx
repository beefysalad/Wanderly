import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/src/lib/utils";

interface SheetItemProps {
  icon: LucideIcon;
  children: string;
  /** Red, for things that delete or leave. */
  bad?: boolean;
  href?: string;
  disabled?: boolean;
  onClick?: () => void;
}

/** One line in an actions sheet: a link or a button. */
export function SheetItem({ icon: Icon, children, bad, href, disabled, onClick }: SheetItemProps) {
  const content = (
    <>
      <Icon className='ic' />
      <span>{children}</span>
    </>
  );
  const className = cn("mi", bad && "bad");
  if (href) {
    return (
      <Link className={className} href={href} onClick={onClick}>
        {content}
      </Link>
    );
  }
  return (
    <button type='button' className={className} disabled={disabled} onClick={onClick}>
      {content}
    </button>
  );
}
