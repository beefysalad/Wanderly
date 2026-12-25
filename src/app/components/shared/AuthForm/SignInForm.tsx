"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { isAxiosError } from "axios";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useSignIn } from "@/src/hooks/useSession";
import { logger } from "@/src/lib/logger";
import { cn } from "@/src/lib/utils";
import { stagger } from "../Site/stagger";
import { signInSchema, type TSignInSchema } from "./authSchema";
import { GoogleButton } from "./GoogleButton";
import { PasswordField } from "./PasswordField";
import { useGoogleButton } from "./useGoogleButton";

interface ISignInFormProps {
  onAuthSuccess: () => void;
  /** Where Google comes back to. */
  next: string;
  /** Why Google sent them back here, if it did. */
  googleError: string | null;
  /** Where "Start free" leads (keeps any ?redirect= the visitor arrived with). */
  signUpHref: string;
  forgotHref: string;
  /** Hands over the typed email, so nobody types it twice. */
  onForgot: (email: string) => void;
  /** Both forms stay mounted so they can slide past each other; the inactive one is hidden. */
  active: boolean;
}

const SIGN_IN_ERRORS: Record<number, string> = {
  401: "Invalid email or password.",
  403: "This account can't be used. Email us if that's a mistake.",
  429: "Too many attempts. Please try again later.",
};

const signInError = (error: unknown) =>
  SIGN_IN_ERRORS[(isAxiosError(error) && error.response?.status) || 0] ??
  "We couldn't log you in. Check your connection and try again.";

export default function SignInForm({ onAuthSuccess, next, googleError, signUpHref, forgotHref, onForgot, active }: ISignInFormProps) {
  const [error, setError] = useState(googleError);
  const signIn = useSignIn();

  const form = useForm<TSignInSchema>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });
  const errors = form.formState.errors;
  const google = useGoogleButton(next, setError);

  const onSubmit = async (values: TSignInSchema) => {
    setError(null);
    try {
      await signIn.mutateAsync(values);
      onAuthSuccess();
    } catch (err) {
      logger.error("Sign in failed", err);
      setError(signInError(err));
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className={cn(!active && "off")}>
      <h1 style={stagger(0)}>Welcome back.</h1>
      <p style={stagger(1)}>Your trips are right where you left them.</p>
      <GoogleButton onClick={google.signIn} disabled={google.loading} style={stagger(2)} />
      <label style={stagger(3)}>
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
      <PasswordField
        registration={form.register("password")}
        autoComplete='current-password'
        error={errors.password?.message}
        style={stagger(4)}
        action={
          <Link className='lnk' href={forgotHref} onClick={() => onForgot(form.getValues("email").trim())}>
            Forgot?
          </Link>
        }
      />
      <button type='submit' className='btn sun' disabled={signIn.isPending} style={stagger(5)}>
        {signIn.isPending ? "Signing in…" : "Login"}
      </button>
      <p className='note err' role='alert' style={stagger(6)}>
        {error}
      </p>
      <p className='alt' style={stagger(7)}>
        <span>
          New here? <Link href={signUpHref}>Start free</Link>
        </span>
        <Link href='/guest/join'>Join with a code</Link>
      </p>
    </form>
  );
}
