"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { isAxiosError } from "axios";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { createReviewSchema, type CreateReviewBody } from "@/src/app/api/reviews/schemas";
import { useCreateReview } from "@/src/hooks/useReviews";
import { cn } from "@/src/lib/utils";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";

/** Posts a real review. */
export function ReviewForm({ onPosted }: { onPosted: () => void }) {
  const createReview = useCreateReview();
  const [message, setMessage] = useState("");

  const form = useForm<CreateReviewBody>({
    resolver: zodResolver(createReviewSchema),
    defaultValues: { rating: 0, name: "", comment: "", email: "" },
  });
  const rating = form.watch("rating");
  const errors = form.formState.errors;

  const onSubmit = async (values: CreateReviewBody) => {
    setMessage("");
    try {
      await createReview.mutateAsync({ rating: values.rating, comment: values.comment, name: values.name || undefined });
      form.reset();
      setMessage("Thanks, it's posted.");
      onPosted();
    } catch (err) {
      setMessage(
        isAxiosError(err) && err.response?.status === 429
          ? "You've submitted too many reviews. Please try again later."
          : apiErrorMessage(err, "Failed to submit review. Please try again."),
      );
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <fieldset aria-label='Rating'>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type='button'
            className={cn(rating >= star && "lit")}
            aria-pressed={rating === star}
            aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
            onClick={() => {
              form.setValue("rating", star, { shouldValidate: true });
              setMessage("");
            }}
          >
            ★
          </button>
        ))}
      </fieldset>
      {errors.rating ? <p className='err'>{errors.rating.message}</p> : null}
      <label>
        Your name
        <input {...form.register("name")} type='text' autoComplete='name' placeholder='Maya J.' />
      </label>
      <label>
        Your review
        <textarea {...form.register("comment")} placeholder="What worked, what didn't." />
        {errors.comment ? <span className='err'>{errors.comment.message}</span> : null}
      </label>
      <button type='submit' className='btn' disabled={createReview.isPending}>
        {createReview.isPending ? "Posting…" : "Post review"}
      </button>
      <p aria-live='polite'>{message}</p>
    </form>
  );
}
