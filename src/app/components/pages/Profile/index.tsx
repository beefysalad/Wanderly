"use client";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { auth } from "@/src/lib/firebase";
import { useCurrentUser } from "@/src/hooks/useCurrentUser";
import { useGroups } from "@/src/hooks/useGroups";
import { useCurrentUserDB } from "@/src/hooks/useProfile";
import { AppShell } from "../../shared/AppShell/AppShell";
import { StateCard } from "../../shared/AppShell/StateCard";
import LoadingState from "../../shared/LoadingState";
import { parseProfileBio } from "../Dashboard/OnboardingWizard/onboardingProfile";
import { vibesOf } from "./profileView";
import { useProfileForm } from "./useProfileForm";
import { ProfileAlerts } from "./components/ProfileAlerts";
import { RecentJourneys } from "./components/RecentJourneys";
import { TravelDna } from "./components/TravelDna";
import { ProfileEditForm } from "./components/ProfileEditForm";
import { ProfileHeader } from "./components/ProfileHeader";
import { ProfileStats } from "./components/ProfileStats";

const ProfileComponent = () => {
  const router = useRouter();
  const { user: firebaseUser, loading: firebaseLoading } = useCurrentUser();
  const { data: userDB, isLoading: dbLoading } = useCurrentUserDB();
  const { data: groupsData } = useGroups();
  const groups = groupsData?.groups || [];

  const edit = useProfileForm(userDB, firebaseUser);

  const handleLogout = async () => {
    await signOut(auth);
  };

  if (firebaseLoading || dbLoading) {
    return (
      <AppShell level='top'>
        <LoadingState />
      </AppShell>
    );
  }

  if (!firebaseUser) {
    return (
      <StateCard
        back={{ href: "/", crumb: "Home" }}
        title='Please sign in to view your profile'
        actionLabel='Login'
        onAction={() => router.push("/login")}
      />
    );
  }

  const displayName =
    userDB?.name || firebaseUser?.displayName || firebaseUser?.email?.split("@")[0] || "Traveler";
  const avatarUrl = edit.photoPreview || userDB?.imageUrl || firebaseUser?.photoURL || null;
  const email = firebaseUser?.email || "";
  const { about, bucketList, crew } = parseProfileBio(userDB?.bio);

  return (
    <AppShell level='top'>
      <div className='flex flex-col gap-6'>
        <ProfileHeader
          displayName={displayName}
          email={email}
          about={about}
          avatarUrl={avatarUrl}
          isEditMode={edit.isEditMode}
          uploadingImage={edit.uploadingImage}
          fileInputRef={edit.fileInputRef}
          onFileChange={edit.handleImageUpload}
          onEditClick={edit.start}
        />

        <ProfileAlerts error={edit.error} uploadError={edit.uploadError} />

        {edit.isEditMode ? (
          <ProfileEditForm
            form={edit.form}
            onSubmit={edit.save}
            onCancel={edit.cancel}
            isSubmitting={edit.isSaving}
            showPasswordSection={edit.showPasswordSection}
            onTogglePasswordSection={edit.togglePasswordSection}
          />
        ) : (
          <>
            <ProfileStats groups={groups} />
            <div className='flex flex-wrap items-start gap-6'>
              <RecentJourneys groups={groups} />
              <TravelDna
                vibes={vibesOf(userDB?.travelStyle)}
                crew={crew}
                bucketList={bucketList}
                onSignOut={handleLogout}
              />
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
};

export default ProfileComponent;
