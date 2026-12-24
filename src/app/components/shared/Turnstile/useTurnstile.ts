import { useCallback, useState } from "react";

/** One form's bot check: the current token, and `renew` to get a new one, since each works only once. */
export function useTurnstile() {
  const [token, setToken] = useState<string | null>(null);
  const [round, setRound] = useState(0);

  const renew = useCallback(() => {
    setToken(null);
    setRound((current) => current + 1);
  }, []);

  return { token, renew, widget: { round, onToken: setToken } };
}
