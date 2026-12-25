"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { safeRedirectPath } from "@/src/lib/utils/redirect";
import { cn } from "@/src/lib/utils";
import ForgotPasswordForm from "../../shared/AuthForm/ForgotPasswordForm";
import { googleErrorMessage } from "../../shared/AuthForm/googleError";
import ResetPasswordForm from "../../shared/AuthForm/ResetPasswordForm";
import SignInForm from "../../shared/AuthForm/SignInForm";
import SignUpForm from "../../shared/AuthForm/SignUpForm";
import { SeaScene } from "../../shared/Site/art/SeaScene";
import { closeOverSweep, openOverSweep } from "../../shared/Site/engine/pageTransition";
import { prefersStill } from "../../shared/Site/engine/scrollEngine";

// Focus waits for the slide, or the browser would jump the moving pane into view.
const SLIDE_MS = 900;

const MESSAGES: Record<string, string> = {
  "/register": "The next trip starts with you.",
  "/forgot-password": "It happens on every trip. Someone forgets something.",
  "/reset-password": "New password, same plans.",
};

/** Everything about getting in, on one screen: the picture and the forms trade places for sign-up. */
const AuthScreen = () => {
  const router = useRouter();
  const pathname = usePathname();
  const registering = pathname === "/register";
  const params = useSearchParams();
  const [typedEmail, setTypedEmail] = useState("");
  const redirectUrl = safeRedirectPath(params.get("redirect"));
  const query = redirectUrl !== "/dashboard" ? `?redirect=${encodeURIComponent(redirectUrl)}` : "";
  const screen = useRef<HTMLDivElement>(null);
  const enterApp = () => router.push(redirectUrl);

  useEffect(() => {
    if (screen.current) openOverSweep(screen.current);
  }, []);

  useEffect(() => {
    const el = screen.current;
    if (!el) return;
    el.scrollTop = 0;
    const timer = setTimeout(
      () => el.querySelector<HTMLInputElement>("form:not(.off) input:not([hidden])")?.focus({ preventScroll: true }),
      prefersStill() ? 0 : SLIDE_MS,
    );
    return () => clearTimeout(timer);
  }, [pathname]);

  const goHome = () => {
    if (screen.current) closeOverSweep(screen.current, () => router.push("/"));
  };

  return (
    <main id='auth' data-live ref={screen} className={cn(registering && "reg")}>
      <button type='button' id='back' onClick={goHome}>
        Back to home
      </button>
      <div className='pane view'>
        <SeaScene time='dawn' />
        <SeaScene time='dusk' className='night' />
        <div className='shade' />
        <div className='msg'>
          <h2>{MESSAGES[pathname] ?? "The trip kept moving while you were away."}</h2>
        </div>
      </div>
      <div className='pane forms'>
        <SignInForm
          active={pathname === "/login"}
          onAuthSuccess={enterApp}
          next={redirectUrl}
          googleError={googleErrorMessage(params.get("error"))}
          signUpHref={`/register${query}`}
          forgotHref={`/forgot-password${query}`}
          onForgot={setTypedEmail}
        />
        <SignUpForm active={registering} onAuthSuccess={enterApp} next={redirectUrl} loginHref={`/login${query}`} />
        <ForgotPasswordForm
          active={pathname === "/forgot-password"}
          startEmail={typedEmail}
          loginHref={`/login${query}`}
        />
        {pathname === "/reset-password" ? <ResetPasswordForm onAuthSuccess={enterApp} /> : null}
      </div>
    </main>
  );
};

export default AuthScreen;
