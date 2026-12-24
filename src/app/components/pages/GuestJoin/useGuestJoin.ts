import { useAnimationControls } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { useValidateGroupCode, type ValidatedGroup } from "@/src/hooks/useGroups";
import { setGuestSession } from "@/src/lib/guest-session";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import { CODE_LENGTH, cleanCode, toCodeChars } from "./guestCode";

interface FoundTrip extends ValidatedGroup {
  code: string;
}

/** The guest flow: type or paste a code, look the trip up, give a name, open the read-only trip. */
export function useGuestJoin() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const validateCode = useValidateGroupCode();
  const [chars, setChars] = useState<string[]>(() => toCodeChars(""));
  const [found, setFound] = useState<FoundTrip | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const shake = useAnimationControls();

  const edit = (next: string[]) => {
    setChars(next);
    // Changing the code invalidates a trip that was already found.
    setFound(null);
    setError(null);
  };

  const onChange = (index: number, event: ChangeEvent<HTMLInputElement>) => {
    const value = cleanCode(event.target.value).slice(-1);
    const next = chars.slice();
    next[index] = value;
    edit(next);
    if (value && index < CODE_LENGTH - 1) boxes.current[index + 1]?.focus();
  };

  const onKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace" && !chars[index] && index > 0) boxes.current[index - 1]?.focus();
  };

  // Pasting a whole code fills every box at once.
  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = cleanCode(event.clipboardData.getData("text")).slice(0, CODE_LENGTH);
    if (!pasted) return;
    event.preventDefault();
    edit(toCodeChars(pasted));
    boxes.current[Math.min(pasted.length, CODE_LENGTH - 1)]?.focus();
  };

  const findTrip = async (code: string): Promise<FoundTrip | null> => {
    setError(null);
    try {
      return { ...(await validateCode.mutateAsync(code)), code };
    } catch (err) {
      setError(apiErrorMessage(err, "We couldn't find a trip with that code."));
      return null;
    }
  };

  const lookUp = async () => {
    const code = chars.join("");
    if (code.length !== CODE_LENGTH) {
      boxes.current[chars.findIndex((char) => !char)]?.focus();
      shake.start({ x: [0, -6, 6, 0], transition: { duration: 0.3 } });
      return;
    }
    setFound(await findTrip(code));
  };

  const openTrip = (guestName: string, trip: FoundTrip) => {
    setGuestSession(trip.code, guestName, trip.groupId, trip.guestToken);
    router.push(`/guest/group/${trip.groupId}`);
  };

  const changeName = (value: string) => {
    setName(value);
    setError(null);
  };

  const join = (event: FormEvent) => {
    event.preventDefault();
    if (!found) return;
    const guestName = name.trim();
    if (!guestName) {
      setError("Tell us what to call you first.");
      return;
    }
    openTrip(guestName, found);
  };

  // A "Look around" link carries ?code=..., so skip the manual code entry and name prompt
  // entirely — there's nothing to personalize for a read-only demo. The boxes are filled in
  // only for anyone who watches it happen.
  useEffect(() => {
    const linkCode = cleanCode(searchParams.get("code") ?? "").slice(0, CODE_LENGTH);
    if (linkCode.length !== CODE_LENGTH) return;
    setChars(toCodeChars(linkCode));
    void findTrip(linkCode).then((trip) => trip && openTrip("Guest", trip));
    // Only ever run once, from the URL this page was loaded with.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    chars,
    boxes,
    shake,
    found,
    name,
    error,
    loading: validateCode.isPending,
    onChange,
    onKeyDown,
    onPaste,
    lookUp,
    changeName,
    join,
  };
}
