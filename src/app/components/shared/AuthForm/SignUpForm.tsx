"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { auth } from "@/src/lib/firebase";
import { logger } from "@/src/lib/logger";
import { cn } from "@/src/lib/utils";
import { errorCode } from "@/src/lib/utils/errorCode";
import { stagger } from "../Site/stagger";
import { passwordStrength, signUpSchema, type TSignUpSchema } from "./authSchema";
import { PasswordField } from "./PasswordField";
import { useGoogleSignIn } from "./useGoogleSignIn";

interface ISignUpFormProps {
  onAuthSuccess: () => void;
  /** Where "Login" leads (keeps any ?redirect= the visitor arrived with). */
  loginHref: string;
  /** Both forms stay mounted so they can slide past each other; the inactive one is hidden. */
  active: boolean;
}

const SIGN_UP_ERRORS: Record<string, string> = {
  "auth/email-already-in-use": "Email is already in use.",
  "auth/weak-password": "Password is too weak.",
  "auth/invalid-email": "Invalid email address.",
};

export default function SignUpForm({ onAuthSuccess, loginHref, active }: ISignUpFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const form = useForm<TSignUpSchema>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: "", email: "", password: "" },
  });
  const errors = form.formState.errors;
  const google = useGoogleSignIn(onAuthSuccess, setError);
  const password = form.watch("password");

  const onSubmit = async (values: TSignUpSchema) => {
    setLoading(true);
    setError(null);
    try {
      const credential = await createUserWithEmailAndPassword(auth, values.email, values.password);
      if (credential.user) {
        await updateProfile(credential.user, { displayName: values.name });
      }
      onAuthSuccess();
    } catch (err) {
      logger.error("Sign up failed", err);
      setError(SIGN_UP_ERRORS[errorCode(err) ?? ""] ?? "Failed to create account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className={cn(!active && "off")}>
      <h1 style={stagger(0)}>Start free.</h1>
      <p style={stagger(1)}>Two minutes to your first trip. No card needed.</p>
      <button type='button' className='btn line' onClick={google.signIn} disabled={google.loading} style={stagger(2)}>
        Continue with Google
      </button>
      <label style={stagger(3)}>
        Your name
        <input
          {...form.register("name")}
          type='text'
          autoComplete='name'
          placeholder='Maya Jimenez'
          aria-invalid={!!errors.name}
        />
        {errors.name ? <span className='err'>{errors.name.message}</span> : null}
      </label>
      <label style={stagger(4)}>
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
        autoComplete='new-password'
        placeholder='At least 8 characters'
        error={errors.password?.message}
        style={stagger(5)}
      />
      <div className='str' data-score={passwordStrength(password)} aria-hidden='true' style={stagger(6)}>
        <i />
        <i />
        <i />
      </div>
      <button type='submit' className='btn sun' disabled={loading} style={stagger(7)}>
        {loading ? "Creating account…" : "Create my account"}
      </button>
      <p className='note err' role='alert' style={stagger(8)}>
        {error}
      </p>
      <p className='alt' style={stagger(9)}>
        <span>
          Already have an account? <Link href={loginHref}>Login</Link>
        </span>
        <Link href='/guest/join'>Just have a code?</Link>
      </p>
      <p className='fine' style={stagger(10)}>
        By signing up you agree to the terms and the privacy policy. We email you about your trips, and nothing else.
      </p>
    </form>
  );
}
