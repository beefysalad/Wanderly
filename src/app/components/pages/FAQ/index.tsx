"use client";

import { useState } from "react";
import { cn } from "@/src/lib/utils";
import { ChipRow } from "../../shared/Site/ChipRow";
import { PageEnd } from "../../shared/Site/PageEnd";
import { PageHero } from "../../shared/Site/PageHero";
import { SitePage } from "../../shared/Site/SitePage";
import { FAQ_CATEGORIES, FAQ_ITEMS, type FaqCategory } from "./faqData";
import { findQuestions } from "./findQuestions";

const FAQComponent = () => {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<FaqCategory>("All");
  const [open, setOpen] = useState<number | null>(0);
  const items = findQuestions(FAQ_ITEMS, { category, search });

  return (
    <SitePage>
      <PageHero
        tone='k-amber'
        art='surf'
        size='short'
        title='Questions people actually ask.'
        lead={`If something isn't here, the answer is probably "not yet, but it's on the list."`}
      >
        <div className='find'>
          <input
            type='search'
            placeholder='Search the questions'
            aria-label='Search the questions'
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setCategory("All");
              setOpen(0);
            }}
          />
        </div>
      </PageHero>
      <section className='sec2 tight'>
        <div className='wrap'>
          <ChipRow
            label='Topics'
            options={FAQ_CATEGORIES}
            selected={category}
            onSelect={(next) => {
              setCategory(next);
              setSearch("");
              setOpen(0);
            }}
          />
          <div aria-live='polite'>
            {items.map((item, index) => (
              <div key={item.question} className={cn("q", open === index && "op")}>
                <button
                  type='button'
                  aria-expanded={open === index}
                  onClick={() => setOpen(open === index ? null : index)}
                >
                  <span>{item.question}</span>
                  <i />
                </button>
                <div>
                  <p>{item.answer}</p>
                </div>
              </div>
            ))}
            {items.length ? null : (
              <p className='lead'>Nothing matches that yet. Try another word, or read the how-to.</p>
            )}
          </div>
        </div>
      </section>
      <PageEnd
        title='Still stuck?'
        lead='The how-to guide walks through each screen step by step.'
        primary={{ href: "/how-to", label: "Read the how-to" }}
        secondary={{ href: "/register", label: "Start free" }}
      />
    </SitePage>
  );
};

export default FAQComponent;
