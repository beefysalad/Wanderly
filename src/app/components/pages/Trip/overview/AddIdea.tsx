"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { createIdeaSchema, IDEA_MAX_LENGTH, type CreateIdeaBody } from "@/src/app/api/trips/[tripId]/ideas/schemas";
import { useAddIdea } from "@/src/hooks/useTripIdeas";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import { FieldError } from "../../../shared/Kit/Field";

/** A field and a plus. It stays ready for the next idea. */
export function AddIdea({ tripId }: { tripId: string }) {
  const addIdea = useAddIdea(tripId);
  const { register, handleSubmit, reset, setError, setFocus, formState } = useForm<CreateIdeaBody>({
    resolver: zodResolver(createIdeaSchema),
    defaultValues: { title: "" },
  });

  const onSubmit = handleSubmit(async ({ title }) => {
    try {
      await addIdea.mutateAsync(title);
      reset();
      setFocus("title");
    } catch (error) {
      setError("title", { message: apiErrorMessage(error, "Couldn't add that. Please try again.") });
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className='addidea'>
        <input
          {...register("title")}
          maxLength={IDEA_MAX_LENGTH}
          placeholder='Add an idea'
          aria-label='Add an idea'
          aria-invalid={!!formState.errors.title}
          autoComplete='off'
          enterKeyHint='send'
        />
        <button type='submit' className='rnd sun' aria-label='Add idea' disabled={formState.isSubmitting}>
          <Plus className='ic' />
        </button>
      </div>
      <FieldError message={formState.errors.title?.message} />
    </form>
  );
}
