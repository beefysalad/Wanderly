import type { ReactNode } from "react";
import { VibePicture } from "./art/VibePicture";

interface EmptyCardProps {
  scheme: string;
  title: string;
  body?: ReactNode;
  children?: ReactNode;
  role?: "alert";
}

/** A landscape with a short message and what to do next: for empty, missing and failed states. */
export function EmptyCard({ scheme, title, body, children, role }: EmptyCardProps) {
  return (
    <div className='empty' role={role}>
      <VibePicture scheme={scheme} />
      <div>
        <h2>{title}</h2>
        {body ? <p>{body}</p> : null}
        {children ? <div className='row'>{children}</div> : null}
      </div>
    </div>
  );
}
