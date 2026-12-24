"use client";

import { useEffect, useRef, useState } from "react";
import { ChipRow } from "../../shared/Site/ChipRow";
import { stagger } from "../../shared/Site/stagger";
import { GUIDES } from "./guides";

const TITLES = GUIDES.map((guide) => guide.title);

/** One guide at a time. A link such as /how-to#save-to-home-screen opens that guide. */
export function GuidePicker() {
  const [title, setTitle] = useState(TITLES[0]);
  const section = useRef<HTMLElement>(null);
  const guide = GUIDES.find((candidate) => candidate.title === title) ?? GUIDES[0];

  useEffect(() => {
    const openLinked = () => {
      const linked = GUIDES.find((candidate) => `#${candidate.id}` === window.location.hash);
      if (!linked) return;
      setTitle(linked.title);
      section.current?.scrollIntoView();
    };
    openLinked();
    window.addEventListener("hashchange", openLinked);
    return () => window.removeEventListener("hashchange", openLinked);
  }, []);

  return (
    <section className='sec2 tight' ref={section}>
      <div className='wrap'>
        <ChipRow label='Guides' options={TITLES} selected={title} onSelect={setTitle} />
        <div className='guide k-amber' aria-live='polite' key={guide.id}>
          <div>
            <h2>{guide.title}</h2>
            <p>{guide.blurb}</p>
          </div>
          <ol>
            {guide.steps.map((step, index) => (
              <li key={step} style={stagger(index)}>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
