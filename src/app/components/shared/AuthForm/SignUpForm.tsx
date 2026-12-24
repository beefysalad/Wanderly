"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { signInWithEmailAndPassword } from "firebase/auth";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRegister } from "@/src/hooks/useRegister";
import { auth } from "@/src/lib/firebase";
import { logger } from "@/src/lib/logger";
import { cn } from "@/src/lib/utils";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import { stagger } from "../Site/stagger";
import { Turnstile } from "../Turnstile";
import { useTurnstile } from "../Turnstile/useTurnstile";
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

export default function SignUpForm({ onAuthSuccess, loginHref, active }: ISignUpFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const register = useRegister();
  const { token, renew, widget } = useTurnstile();

  const form = useForm<TSignUpSchema>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: "", email: "", password: "" },
  });
  const errors = form.formState.errors;
  const google = useGoogleSignIn(onAuthSuccess, setError);
  const password = form.watch("password");

  const onSubmit = async (values: TSignUpSchema) => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      await register.mutateAsync({ ...values, turnstileToken: token });
    } catch (err) {
      logger.error("Sign up failed", err);
      setError(apiErrorMessage(err, "Failed to create account. Please try again."));
      setLoading(false);
      renew();
      return;
    }
    try {
      await signInWithEmailAndPassword(auth, values.email, values.password);
      onAuthSuccess();
    } catch (err) {
      logger.error("Sign in after sign up failed", err);
      setError("Your account is ready, but we couldn't sign you in. Please log in.");
      renew();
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
      <Turnstile action='signup' active={active} {...widget} style={stagger(7)} />
      <button type='submit' className='btn sun' disabled={loading || !token} style={stagger(8)}>
        {loading ? "Creating account…" : "Create my account"}
      </button>
      <p className='note err' role='alert' style={stagger(9)}>
        {error}
      </p>
      <p className='alt' style={stagger(10)}>
        <span>
          Already have an account? <Link href={loginHref}>Login</Link>
        </span>
        <Link href='/guest/join'>Just have a code?</Link>
      </p>
      <p className='fine' style={stagger(11)}>
        By signing up you agree to the{" "}
        <Link href='/terms' target='_blank'>
          terms
        </Link>{" "}
        and the{" "}
        <Link href='/privacy' target='_blank'>
          privacy policy
        </Link>
        . We only email you about your account.
      </p>
    </form>
  );
}
