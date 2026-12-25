import { useEffect, useState } from "react";

const MINUTE = 60_000;

/** The time, kept up to the minute, so a page left open moves on by itself: at midnight, or when a plan starts. */
export function useNow(): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const update = () => {
      clearTimeout(timer);
      setNow(new Date());
      timer = setTimeout(update, MINUTE - (Date.now() % MINUTE));
    };
    // Phones pause timers in the background.
    const onVisible = () => {
      if (document.visibilityState === "visible") update();
    };

    timer = setTimeout(update, MINUTE - (Date.now() % MINUTE));
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return now;
}
