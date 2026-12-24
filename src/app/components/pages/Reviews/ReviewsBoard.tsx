"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useReviews } from "@/src/hooks/useReviews";
import { prefersStill } from "../../shared/Site/engine/scrollEngine";
import { ratingSpread } from "./ratingSpread";
import { ReviewCard } from "./ReviewCard";
import { ReviewForm } from "./ReviewForm";

const PAGE_SIZE = 6;

/** Average, spread and cards from the real reviews, and the form that adds one. */
export function ReviewsBoard() {
  const [limit, setLimit] = useState(PAGE_SIZE);
  const cards = useRef<HTMLDivElement>(null);

  // Every review feeds the average and the spread; only `limit` of them are shown as cards.
  const { data, isLoading, isError } = useReviews(1, 10000);

  const everything = data?.reviews ?? [];
  const reviews = everything.slice(0, limit);
  const total = data?.total ?? 0;
  const { average, shares } = ratingSpread(everything.map((review) => review.rating));

  /** Adds the next cards and brings the first of them into view: on phones they join the end of a sideways strip. */
  const showMore = () => {
    flushSync(() => setLimit(limit + PAGE_SIZE));
    cards.current?.children[limit]?.scrollIntoView({
      behavior: prefersStill() ? "auto" : "smooth",
      block: "nearest",
      inline: "center",
    });
  };

  const showNewest = () => {
    const el = cards.current;
    if (!el) return;
    el.scrollLeft = 0;
    el.scrollIntoView({ behavior: prefersStill() ? "auto" : "smooth", block: "center" });
  };

  return (
    <>
      <section className='sec2'>
        <div className='wrap'>
          {isLoading ? (
            <p className='lead'>Loading reviews…</p>
          ) : isError ? (
            <p className='lead'>Couldn&apos;t load reviews right now. Please try again later.</p>
          ) : total === 0 ? (
            <p className='lead'>No reviews yet. Be the first to leave one below.</p>
          ) : (
            <>
              <div className='score'>
                <div>
                  <div className='big'>{average.toFixed(1)}</div>
                  <p>
                    out of 5, from {total} {total === 1 ? "review" : "reviews"}
                  </p>
                </div>
                <div className='sp'>
                  {shares.map(({ stars, percent }) => (
                    <div key={stars}>
                      {stars}
                      <u>
                        <i style={{ width: `${percent}%` }} />
                      </u>
                    </div>
                  ))}
                </div>
              </div>
              <div className='revs' ref={cards} role='region' tabIndex={0} aria-label='Reviews'>
                {reviews.map((review, index) => (
                  // Counted from the oldest, so a card keeps its colour when newer ones arrive.
                  <ReviewCard key={review.id} review={review} number={total - index} />
                ))}
              </div>
              {reviews.length < total ? (
                <div className='row more'>
                  <button type='button' className='btn line' onClick={showMore}>
                    Show more reviews
                  </button>
                </div>
              ) : null}
            </>
          )}
        </div>
      </section>
      <section className='sec2 flush'>
        <div className='wrap'>
          <div className='say k-orange' data-in='tilt'>
            <div>
              <h2>Used it for a trip? Say so.</h2>
              <p>Including the parts that annoyed you. That&apos;s the useful half.</p>
            </div>
            <ReviewForm onPosted={showNewest} />
          </div>
        </div>
      </section>
    </>
  );
}
