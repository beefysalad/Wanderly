"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useJoinGroup } from "@/src/hooks/useGroups";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import { PageTransition } from "../../shared/AppShell/PageTransition";
import { codeProblem } from "../../shared/groupCode";
import { Btn } from "../../shared/Kit/Button";
import { CodeField } from "../../shared/Kit/CodeField";
import { FieldError } from "../../shared/Kit/Field";
import { TopBar } from "../../shared/Kit/TopBar";

export default function JoinGroupPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const joinGroup = useJoinGroup();
  // Stays disabled after joining, until the group opens.
  const isBusy = joinGroup.isPending || joinGroup.isSuccess;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const problem = codeProblem(code);
    setError(problem);
    if (problem || isBusy) return;
    try {
      const { group } = await joinGroup.mutateAsync({ groupCode: code });
      if (group) router.push(`/group/${group.id}`);
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to join group"));
    }
  };

  return (
    <PageTransition>
      <TopBar back={{ href: "/groups", crumb: "Join a group" }} />
      <div className='joinp'>
        <form className='tkt' onSubmit={submit} noValidate>
          <h1 className='big md'>Join a group</h1>
          <p>Type the six characters your friend shared.</p>
          <CodeField
            value={code}
            onChange={(next) => {
              setCode(next);
              setError(null);
            }}
          />
          <FieldError message={error} />
          <Btn type='submit' tone='navy' disabled={isBusy}>
            {isBusy ? "Joining…" : "Join group"}
          </Btn>
        </form>
      </div>
    </PageTransition>
  );
}
