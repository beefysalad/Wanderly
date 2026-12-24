import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useValidateGroupCode, type ValidatedGroup } from "@/src/hooks/useGroups";
import { setGuestSession } from "@/src/lib/guest-session";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import { cleanCode, codeProblem } from "../../shared/groupCode";

interface FoundTrip extends ValidatedGroup {
  code: string;
}

/** The guest flow: type or paste a code, look the trip up, give a name, open the read-only trip. */
export function useGuestJoin() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const validateCode = useValidateGroupCode();
  const [code, setCode] = useState("");
  const [found, setFound] = useState<FoundTrip | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const changeCode = (value: string) => {
    setCode(value);
    setError(null);
  };

  const changeName = (value: string) => {
    setName(value);
    setError(null);
  };

  const findTrip = async (wanted: string): Promise<FoundTrip | null> => {
    setError(null);
    try {
      return { ...(await validateCode.mutateAsync(wanted)), code: wanted };
    } catch (err) {
      setError(apiErrorMessage(err, "We couldn't find a trip with that code."));
      return null;
    }
  };

  const lookUp = async (event: FormEvent) => {
    event.preventDefault();
    const problem = codeProblem(code);
    setError(problem);
    if (!problem) setFound(await findTrip(code));
  };

  const openTrip = (guestName: string, trip: FoundTrip) => {
    setGuestSession(trip.code, guestName, trip.groupId, trip.guestToken);
    router.push(`/guest/group/${trip.groupId}`);
  };

  const join = (event: FormEvent) => {
    event.preventDefault();
    const guestName = name.trim();
    if (!guestName) setError("Tell us what to call you first.");
    else if (found) openTrip(guestName, found);
  };

  /** Back to the code, to look at another trip. */
  const startOver = () => {
    setFound(null);
    setError(null);
  };

  // A "Look around" link carries ?code=..., so skip the manual code entry and name prompt
  // entirely: there's nothing to personalize for a read-only demo. The cells are filled in
  // only for anyone who watches it happen.
  useEffect(() => {
    const linkCode = cleanCode(searchParams.get("code") ?? "");
    if (codeProblem(linkCode)) return;
    setCode(linkCode);
    void findTrip(linkCode).then((trip) => trip && openTrip("Guest", trip));
    // Only ever run once, from the URL this page was loaded with.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    code,
    found,
    name,
    error,
    loading: validateCode.isPending,
    changeCode,
    lookUp,
    changeName,
    join,
    startOver,
  };
}
