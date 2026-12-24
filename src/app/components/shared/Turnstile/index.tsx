"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { TurnstileAction } from "@/src/lib/turnstile-token";
import { logger } from "@/src/lib/logger";
import { loadTurnstile } from "./loadTurnstile";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
// Cloudflare's full-width box needs this much room; narrower forms get its small square one.
const MIN_FULL_WIDTH = 300;

interface TurnstileProps {
  action: TurnstileAction;
  /** From `useTurnstile`: a new number runs the check again. */
  round: number;
  /** A fresh token, or null once it expires or the check fails. */
  onToken: (token: string | null) => void;
  /** False keeps the space but runs no check, for a form that is mounted and hidden. */
  active?: boolean;
  style?: CSSProperties;
}

/** Cloudflare's bot check, in a box of fixed height so the form doesn't jump while it loads. */
export function Turnstile({ action, round, onToken, active = true, style }: TurnstileProps) {
  const slot = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(!SITE_KEY);

  useEffect(() => {
    const el = slot.current;
    if (!active || !SITE_KEY || !el) return;

    let widgetId: string | null = null;
    let cancelled = false;

    loadTurnstile()
      .then((turnstile) => {
        if (cancelled) return;
        const compact = el.clientWidth < MIN_FULL_WIDTH;
        el.toggleAttribute("data-compact", compact);
        widgetId = turnstile.render(el, {
          sitekey: SITE_KEY,
          action,
          theme: "dark",
          size: compact ? "compact" : "flexible",
          callback: (token) => {
            setFailed(false);
            onToken(token);
          },
          // Cloudflare then runs the check again by itself.
          "expired-callback": () => onToken(null),
          "error-callback": () => onToken(null),
        });
      })
      .catch((error) => {
        if (cancelled) return;
        logger.error("Turnstile didn't load", error);
        setFailed(true);
      });

    return () => {
      cancelled = true;
      if (widgetId) window.turnstile?.remove(widgetId);
      onToken(null);
    };
  }, [action, active, onToken, round]);

  return (
    <div className='human' style={style}>
      <p role='status'>
        {failed
          ? "The security check couldn't load. Turn off any ad blocker for this page, then reload."
          : "Checking that you're human…"}
      </p>
      <div ref={slot} />
    </div>
  );
}
