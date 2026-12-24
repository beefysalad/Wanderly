import type { ReactNode } from "react";
import { cn } from "@/src/lib/utils";
import { HeroArt, type HeroScene } from "./art/HeroArt";
import { RisingTitle } from "./text";

interface PageHeroProps {
  title: string;
  lead: string;
  art: HeroScene;
  /** Background, one of the k-* colour fields. */
  tone: "k-amber" | "k-orange" | "k-blue" | "k-paper" | "k-navy" | "k-dawn";
  size?: "full" | "short";
  /** Extra content under the lead, e.g. the FAQ search. */
  children?: ReactNode;
}

/** The illustrated opening of every inner page. */
export function PageHero({ title, lead, art, tone, size, children }: PageHeroProps) {
  return (
    <section className={cn("ph", tone, size)}>
      <HeroArt scene={art} />
      <div className='wrap'>
        <RisingTitle>{title}</RisingTitle>
        <p className='lead'>{lead}</p>
        {children}
      </div>
    </section>
  );
}
