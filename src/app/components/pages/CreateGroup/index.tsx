"use client";

import { PageTransition } from "../../shared/AppShell/PageTransition";
import { CoverScene } from "../../shared/Kit/art/GroupPicture";
import { Btn } from "../../shared/Kit/Button";
import { CoverField } from "../../shared/Kit/CoverField";
import { cssVars } from "../../shared/Kit/cssVars";
import { Field, FieldError, FormDock } from "../../shared/Kit/Field";
import { TopBar } from "../../shared/Kit/TopBar";
import { VibePicker } from "../../shared/Kit/VibePicker";
import { WipeScene } from "../../shared/Kit/WipeScene";
import { useCreateGroupForm } from "./useCreateGroupForm";

/** Name a group, choose its vibe and maybe a cover photo, with a preview changing as you go. */
export default function CreateGroupPage() {
  const { form, photo, colorScheme, vibe, error, onSubmit, isBusy } = useCreateGroupForm();

  return (
    <PageTransition>
      <TopBar over back={{ href: "/groups", crumb: "New group" }} />
      <div className='maker'>
        <section className='hero preview' aria-hidden='true'>
          {photo.preview ? <CoverScene cover={photo.preview} /> : <WipeScene scheme={colorScheme} />}
          <div className='shade' />
          <div className='htxt'>
            <p className='big md'>{form.watch("groupName").trim() || "Your group"}</p>
            <p>{vibe.name} group</p>
          </div>
        </section>
        <div className='body form'>
          <h1 className='vh'>New group</h1>
          <form onSubmit={onSubmit} noValidate>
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
            <div className='coverpick' style={cssVars({ i: 2 })}>
              <CoverField
                label={photo.file ? "Choose another photo" : "Add a cover photo (optional)"}
                preparing={photo.preparing}
                disabled={isBusy}
                error={photo.error}
                onPick={photo.pick}
              />
              {photo.file ? (
                <Btn small tone='line' onClick={photo.clear} disabled={isBusy}>
                  Remove photo
                </Btn>
              ) : null}
            </div>
            <FieldError message={error} />
            <FormDock>
              <Btn type='submit' disabled={isBusy || photo.preparing}>
                {isBusy ? "Creating…" : "Create group"}
              </Btn>
            </FormDock>
          </form>
        </div>
      </div>
    </PageTransition>
  );
}
