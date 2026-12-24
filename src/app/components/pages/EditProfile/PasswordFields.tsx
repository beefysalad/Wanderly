import type { UseFormReturn } from "react-hook-form";
import { Field } from "../../shared/Kit/Field";
import type { TEditProfileSchema } from "./editProfileZod";

/** The current password and the new one twice. */
export function PasswordFields({ form }: { form: UseFormReturn<TEditProfileSchema> }) {
  const { errors } = form.formState;
  return (
    <>
      <Field
        type='password'
        label='Current password'
        autoComplete='current-password'
        error={errors.currentPassword?.message}
        {...form.register("currentPassword")}
      />
      <Field
        type='password'
        label='New password'
        autoComplete='new-password'
        index={1}
        error={errors.newPassword?.message}
        {...form.register("newPassword")}
      />
      <Field
        type='password'
        label='New password again'
        autoComplete='new-password'
        index={2}
        error={errors.confirmPassword?.message}
        {...form.register("confirmPassword")}
      />
    </>
  );
}
