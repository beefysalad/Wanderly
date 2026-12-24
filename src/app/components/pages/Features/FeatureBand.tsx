import type { ReactNode } from "react";
import { cn } from "@/src/lib/utils";

interface FeatureBandProps {
  tone: string;
  title: string;
  body: string;
  points: string[];
  /** The mock-up shown beside the text. */
  children: ReactNode;
}

/** One feature on a full-screen field of colour. */
export function FeatureBand({ tone, title, body, points, children }: FeatureBandProps) {
  return (
    <section className={cn("feat", tone)}>
      <div className='wrap'>
        <div data-in='up'>
          <h2>{title}</h2>
          <p>{body}</p>
          <ul>
            {points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
        {children}
      </div>
    </section>
  );
}
