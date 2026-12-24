"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useCreateGroup } from "@/src/hooks/useGroups";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import { getVibeInfo } from "@/src/lib/utils/groupColors";
import { PageTransition } from "../../shared/AppShell/PageTransition";
import { Btn } from "../../shared/Kit/Button";
import { cssVars } from "../../shared/Kit/cssVars";
import { Field, FieldError, FormDock } from "../../shared/Kit/Field";
import { TopBar } from "../../shared/Kit/TopBar";
import { VibePicker } from "../../shared/Kit/VibePicker";
import { WipeScene } from "../../shared/Kit/WipeScene";
import { createGroupSchema, type TCreateGroupSchema } from "./createGroupZod";

/** Name a group and choose its vibe, with the group's landscape changing as you go. */
export default function CreateGroupPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const createGroup = useCreateGroup();
  const form = useForm<TCreateGroupSchema>({
    resolver: zodResolver(createGroupSchema),
    defaultValues: { groupName: "", colorScheme: "blue" },
  });
  const colorScheme = form.watch("colorScheme");
  const vibe = getVibeInfo(colorScheme);

  const onSubmit = async (values: TCreateGroupSchema) => {
    setError(null);
    try {
      const { group } = await createGroup.mutateAsync({
        name: values.groupName,
        colorScheme: values.colorScheme,
        emoji: vibe.emoji,
      });
      if (group) router.push(`/group/${group.id}`);
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to create group"));
    }
  };

  // Stays disabled after saving, until the new group opens.
  const isBusy = createGroup.isPending || createGroup.isSuccess;

  return (
    <PageTransition>
      <TopBar over back={{ href: "/groups", crumb: "New group" }} />
      <div className='maker'>
        <section className='hero preview' aria-hidden='true'>
          <WipeScene scheme={colorScheme} />
          <div className='shade' />
          <div className='htxt'>
            <p className='big md'>{form.watch("groupName").trim() || "Your group"}</p>
            <p>{vibe.name} group</p>
          </div>
        </section>
        <div className='body form'>
          <h1 className='vh'>New group</h1>
          <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <Field
              label='What should we call this group?'
              placeholder='e.g. Paraluman'
              maxLength={40}
              error={form.formState.errors.groupName?.message}
              {...form.register("groupName")}
            />
            <fieldset className='fl' style={cssVars({ i: 1 })}>
              <legend>Choose the vibe</legend>
              <VibePicker value={colorScheme} onChange={(scheme) => form.setValue("colorScheme", scheme)} />
            </fieldset>
            <FieldError message={error} />
            <FormDock>
              <Btn type='submit' disabled={isBusy}>
                {isBusy ? "Creating…" : "Create group"}
              </Btn>
            </FormDock>
          </form>
        </div>
      </div>
    </PageTransition>
  );
}
