"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { MailCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useForgotPassword } from "@/src/hooks/useForgotPassword";
import { logger } from "@/src/lib/logger";
import { cn } from "@/src/lib/utils";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import { errorCode } from "@/src/lib/utils/errorCode";
import { stagger } from "../Site/stagger";
import { forgotPasswordSchema, type TForgotPasswordSchema } from "./authSchema";

const RESEND_AFTER_MS = 30_000;

interface ForgotPasswordFormProps {
  /** What was already typed on the login form. */
  startEmail: string;
  loginHref: string;
  active: boolean;
}

export default function ForgotPasswordForm({ startEmail, loginHref, active }: ForgotPasswordFormProps) {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const forgotPassword = useForgotPassword();

  const form = useForm<TForgotPasswordSchema>({
    resolver: zodResolver(forgotPasswordSchema),
    values: { email: startEmail },
  });
  const errors = form.formState.errors;

  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => setWaiting(false), RESEND_AFTER_MS);
    return () => clearTimeout(timer);
  }, [waiting]);

  const send = async ({ email }: TForgotPasswordSchema) => {
    setError(null);
    try {
      await forgotPassword.mutateAsync(email);
    } catch (err) {
      logger.error("Password reset failed", err);
      // Firebase's own email says when there is no account. That must look the same as a sent one.
      if (errorCode(err) !== "auth/user-not-found") {
        setError(apiErrorMessage(err, "We couldn't send the email. Please try again."));
        return;
      }
    }
    setSentTo(email);
    setWaiting(true);
  };

  const sending = forgotPassword.isPending;
  const message = (
    <p className='note err' role='alert' style={stagger(4)}>
      {error}
    </p>
  );

  if (sentTo) {
    return (
      <form key='sent' onSubmit={form.handleSubmit(send)} noValidate className={cn(!active && "off")}>
        <span className='badge' style={stagger(0)}>
          <MailCheck aria-hidden='true' />
        </span>
        <h1 style={stagger(1)}>Check your email.</h1>
        <p role='status' style={stagger(2)}>
          If <b>{sentTo}</b> has a Wanderly account, a reset link is on its way. It can take a minute, so look in your
          spam folder too.
        </p>
        <button type='submit' className='btn sun' disabled={sending || waiting} style={stagger(3)}>
          {sending ? "Sending…" : waiting ? "Sent. You can resend soon" : "Send it again"}
        </button>
        {message}
        <p className='alt' style={stagger(5)}>
          <button type='button' className='lnk' onClick={() => setSentTo(null)}>
            Use another email
          </button>
          <Link href={loginHref}>Back to login</Link>
        </p>
      </form>
    );
  }

  return (
    <form key='ask' onSubmit={form.handleSubmit(send)} noValidate className={cn(!active && "off")}>
      <h1 style={stagger(0)}>Forgot it?</h1>
      <p style={stagger(1)}>Tell us your email and we&apos;ll send you a link to pick a new password.</p>
      <label style={stagger(2)}>
        Email
        <input
          {...form.register("email")}
          type='email'
          autoComplete='email'
          placeholder='you@example.com'
          aria-invalid={!!errors.email}
        />
        {errors.email ? <span className='err'>{errors.email.message}</span> : null}
      </label>
      <button type='submit' className='btn sun' disabled={sending} style={stagger(3)}>
        {sending ? "Sending…" : "Send reset link"}
      </button>
      {message}
      <p className='alt' style={stagger(5)}>
        <span>
          Remembered it? <Link href={loginHref}>Login</Link>
        </span>
      </p>
    </form>
  );
}
