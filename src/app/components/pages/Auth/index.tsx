"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { safeRedirectPath } from "@/src/lib/utils/redirect";
import { cn } from "@/src/lib/utils";
import SignInForm from "../../shared/AuthForm/SignInForm";
import SignUpForm from "../../shared/AuthForm/SignUpForm";
import { SeaScene } from "../../shared/Site/art/SeaScene";
import { closeOverSweep, openOverSweep } from "../../shared/Site/engine/pageTransition";
import { prefersStill } from "../../shared/Site/engine/scrollEngine";

// Focus waits for the slide, or the browser would jump the moving pane into view.
const SLIDE_MS = 900;

/** Login and register on one screen: the picture and the forms trade places when switching between them. */
const AuthScreen = () => {
  const router = useRouter();
  const registering = usePathname() === "/register";
  const redirectUrl = safeRedirectPath(useSearchParams().get("redirect"));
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
      () => el.querySelector<HTMLInputElement>("form:not(.off) input")?.focus({ preventScroll: true }),
      prefersStill() ? 0 : SLIDE_MS,
    );
    return () => clearTimeout(timer);
  }, [registering]);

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
          <h2>{registering ? "The next trip starts with you." : "The trip kept moving while you were away."}</h2>
        </div>
      </div>
      <div className='pane forms'>
        <SignInForm active={!registering} onAuthSuccess={enterApp} signUpHref={`/register${query}`} />
        <SignUpForm active={registering} onAuthSuccess={enterApp} loginHref={`/login${query}`} />
      </div>
    </main>
  );
};

export default AuthScreen;
