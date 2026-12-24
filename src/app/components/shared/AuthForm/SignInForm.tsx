"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { signInWithEmailAndPassword } from "firebase/auth";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { auth } from "@/src/lib/firebase";
import { logger } from "@/src/lib/logger";
import { cn } from "@/src/lib/utils";
import { errorCode } from "@/src/lib/utils/errorCode";
import { stagger } from "../Site/stagger";
import { signInSchema, type TSignInSchema } from "./authSchema";
import { GoogleButton } from "./GoogleButton";
import { PasswordField } from "./PasswordField";
import { useGoogleSignIn } from "./useGoogleSignIn";

interface ISignInFormProps {
  onAuthSuccess: () => void;
  /** Where "Start free" leads (keeps any ?redirect= the visitor arrived with). */
  signUpHref: string;
  forgotHref: string;
  /** Hands over the typed email, so nobody types it twice. */
  onForgot: (email: string) => void;
  /** Both forms stay mounted so they can slide past each other; the inactive one is hidden. */
  active: boolean;
}

const SIGN_IN_ERRORS: Record<string, string> = {
  "auth/invalid-credential": "Invalid email or password.",
  "auth/user-not-found": "No account found with this email.",
  "auth/wrong-password": "Incorrect password.",
  "auth/too-many-requests": "Too many attempts. Please try again later.",
};

export default function SignInForm({ onAuthSuccess, signUpHref, forgotHref, onForgot, active }: ISignInFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const form = useForm<TSignInSchema>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });
  const errors = form.formState.errors;
  const google = useGoogleSignIn(onAuthSuccess, setError);

  const onSubmit = async (values: TSignInSchema) => {
    setLoading(true);
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, values.email, values.password);
      onAuthSuccess();
    } catch (err) {
      logger.error("Sign in failed", err);
      setError(SIGN_IN_ERRORS[errorCode(err) ?? ""] ?? "Failed to sign in. Please check your credentials.");
    } finally {
      setLoading(false);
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
      <button type='submit' className='btn sun' disabled={loading} style={stagger(5)}>
        {loading ? "Signing in…" : "Login"}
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
