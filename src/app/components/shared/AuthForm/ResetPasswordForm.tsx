"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LinkIcon } from "lucide-react";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { useForm } from "react-hook-form";
import { isDeadResetLink, useResetEmail, useResetPassword, useSignInAfterReset } from "@/src/hooks/useResetPassword";
import { logger } from "@/src/lib/logger";
import { errorCode } from "@/src/lib/utils/errorCode";
import { stagger } from "../Site/stagger";
import { newPasswordSchema, type TNewPasswordSchema } from "./authSchema";
import { PasswordField } from "./PasswordField";
import { PasswordStrength } from "./PasswordStrength";

const WEAK = new Set(["auth/weak-password", "auth/password-does-not-meet-requirements"]);

function onHashChange(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}

/** The code from the emailed link, kept after the # so it never reaches a server log. Null until the browser reads it. */
const useLinkCode = () =>
  useSyncExternalStore<string | null>(onHashChange, () => window.location.hash.slice(1), () => null);

export default function ResetPasswordForm({ onAuthSuccess }: { onAuthSuccess: () => void }) {
  const code = useLinkCode();
  const link = useResetEmail(code ?? "");
  const resetPassword = useResetPassword();
  const signIn = useSignInAfterReset();
  const [dead, setDead] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<TNewPasswordSchema>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { password: "" },
  });
  const password = form.watch("password");

  const onSubmit = async (values: TNewPasswordSchema) => {
    if (!code || !link.data) return;
    setError(null);
    try {
      await resetPassword.mutateAsync({ code, password: values.password });
    } catch (err) {
      logger.error("Saving a new password failed", err);
      if (isDeadResetLink(err)) setDead(true);
      else if (WEAK.has(errorCode(err) ?? "")) setError("That password is too weak. Try a longer one.");
      else setError("We couldn't save your password. Please try again.");
      return;
    }
    try {
      await signIn.mutateAsync({ email: link.data, password: values.password });
      onAuthSuccess();
    } catch (err) {
      logger.error("Sign in after a password reset failed", err);
      setSaved(true);
    }
  };

  if (saved) {
    return (
      <form key='saved'>
        <h1 style={stagger(0)}>Password saved.</h1>
        <p role='status' style={stagger(1)}>
          Your new password works from now on. Log in with it to continue.
        </p>
        <Link href='/login' className='btn sun' style={stagger(2)}>
          Login
        </Link>
      </form>
    );
  }

  if (dead || code === "" || isDeadResetLink(link.error)) {
    return (
      <form key='dead'>
        <span className='badge' style={stagger(0)}>
          <LinkIcon aria-hidden='true' />
        </span>
        <h1 style={stagger(1)}>This link has expired.</h1>
        <p role='alert' style={stagger(2)}>
          Reset links work once and only for a short while. Ask for a new one and use the latest email.
        </p>
        <Link href='/forgot-password' className='btn sun' style={stagger(3)}>
          Send a new link
        </Link>
        <p className='alt' style={stagger(4)}>
          <Link href='/login'>Back to login</Link>
        </p>
      </form>
    );
  }

  if (link.isError) {
    return (
      <form key='failed'>
        <h1 style={stagger(0)}>We couldn&apos;t check your link.</h1>
        <p role='alert' style={stagger(1)}>
          Check your connection, then try again.
        </p>
        <button type='button' className='btn sun' onClick={() => link.refetch()} style={stagger(2)}>
          Try again
        </button>
      </form>
    );
  }

  const saving = resetPassword.isPending || signIn.isPending;

  return (
    <form key='new' onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <h1 style={stagger(0)}>Pick a new one.</h1>
      <p role='status' style={stagger(1)}>
        {link.data ? (
          <>
            New password for <b>{link.data}</b>.
          </>
        ) : (
          "Checking your link…"
        )}
      </p>
      {/* Tells password managers whose password this is. */}
      <input type='email' autoComplete='username' value={link.data ?? ""} readOnly hidden />
      <PasswordField
        label='New password'
        registration={form.register("password")}
        autoComplete='new-password'
        placeholder='At least 8 characters'
        error={form.formState.errors.password?.message}
        style={stagger(2)}
      />
      <PasswordStrength password={password} style={stagger(3)} />
      <button type='submit' className='btn sun' disabled={saving || !link.data} style={stagger(4)}>
        {saving ? "Saving…" : "Save and log in"}
      </button>
      <p className='note err' role='alert' style={stagger(5)}>
        {error}
      </p>
    </form>
  );
}
