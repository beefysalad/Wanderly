"use client";

import { Camera, ShieldCheck } from "lucide-react";
import { useCurrentUser } from "@/src/hooks/useCurrentUser";
import { useCurrentUserDB } from "@/src/hooks/useProfile";
import { FormPage } from "../../shared/AppShell/FormPage";
import { Btn } from "../../shared/Kit/Button";
import { Field, FieldError, FormDock, TextField } from "../../shared/Kit/Field";
import LoadingState from "../../shared/LoadingState";
import { StateMessage } from "../../shared/StateMessage";
import { blockingQuery } from "../../shared/StateMessage/loadError";
import { UserAvatar } from "../../shared/UserAvatar";
import { PasswordFields } from "./PasswordFields";
import { useEditProfile } from "./useEditProfile";

const BACK = { href: "/profile", crumb: "Profile" };

/** Your name, photo, intro, travel style and password. */
export default function EditProfileComponent() {
  const { user } = useCurrentUser();
  const profileQuery = useCurrentUserDB();
  const { data: record, isLoading } = profileQuery;
  const failed = blockingQuery(profileQuery);
  const edit = useEditProfile(record, user);
  const { form } = edit;
  const { errors } = form.formState;

  if (isLoading || failed) {
    return (
      <FormPage back={BACK} title='Edit profile'>
        {failed ? <StateMessage variant='error' query={failed} what='your profile' /> : <LoadingState />}
      </FormPage>
    );
  }

  return (
    <FormPage back={BACK} title='Edit profile' lead='Your groups see your name and photo.'>
      <form onSubmit={form.handleSubmit(edit.save)} noValidate>
        <div className='photo'>
          <UserAvatar
            name={form.watch("name") || "?"}
            colorKey={user?.email ?? undefined}
            imageUrl={edit.photoPreview}
            size='xxl'
          />
          <Btn
            icon={Camera}
            tone='line'
            small
            disabled={edit.uploadingImage}
            onClick={() => edit.fileInputRef.current?.click()}
          >
            {edit.uploadingImage ? "Uploading…" : "Change photo"}
          </Btn>
          <input type='file' ref={edit.fileInputRef} onChange={edit.handleImageUpload} accept='image/*' hidden />
        </div>
        <FieldError message={edit.uploadError} />
        <Field label='Name' error={errors.name?.message} {...form.register("name")} />
        <TextField
          label="Bio"
          placeholder="A short intro"
          rows={2}
          index={1}
          error={errors.bio?.message}
          {...form.register("bio")}
        />
        <Field
          label='Travel style'
          placeholder='e.g. Foodie, nature lover'
          index={2}
          error={errors.travelStyle?.message}
          {...form.register("travelStyle")}
        />
        <Field
          label='Bucket list top pick'
          placeholder='e.g. Kyoto, Japan'
          index={3}
          error={errors.bucketList?.message}
          {...form.register("bucketList")}
        />
        <button type='button' className='addrow' aria-expanded={edit.showPasswordSection} onClick={edit.togglePasswordSection}>
          <ShieldCheck className='ic' />
          {edit.showPasswordSection ? "Keep current password" : "Change password"}
        </button>
        {edit.showPasswordSection ? <PasswordFields form={form} /> : null}
        <FieldError message={edit.error} />
        <FormDock>
          <Btn type='submit' disabled={edit.isSaving || edit.uploadingImage}>
            {edit.isSaving ? "Saving…" : "Save changes"}
          </Btn>
        </FormDock>
      </form>
    </FormPage>
  );
}
