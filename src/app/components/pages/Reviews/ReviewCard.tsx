import { cn } from "@/src/lib/utils";
import type { Review } from "@/src/shared/types";

const TONES = ["k-paper", "k-blue", "k-amber", "k-orange"];

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export function ReviewCard({ review, number }: { review: Review; number: number }) {
  return (
    <article className={cn("rev", TONES[(number - 1) % TONES.length])}>
      <div className='stars' role='img' aria-label={`${review.rating} out of 5 stars`}>
        {"★".repeat(review.rating)}
        {"☆".repeat(5 - review.rating)}
      </div>
      <p>{review.comment}</p>
      <small>
        {review.name?.trim() || "Anonymous"}, {formatDate(review.createdAt)}
      </small>
    </article>
  );
}
