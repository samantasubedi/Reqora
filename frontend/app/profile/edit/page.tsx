"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { TableError } from "@/app/admin/components/TableError";
import PageHeader from "@/app/admin/components/ui/PageHeader";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import ImagesCard from "../components/ImagesCard";
import PasswordCard from "../components/PasswordCard";
import ProfileFormCard from "../components/ProfileFormCard";
import ProfileSkeleton from "../components/ProfileSkeleton";
import { useProfile } from "../hooks/profileHooks";
import type { StagedProfileImage } from "../types";

const EditProfilePage = () => {
  const router = useRouter();
  const { data: profile, isLoading, refetch } = useProfile();
  const [stagedAvatar, setStagedAvatar] = useState<StagedProfileImage | null>(
    null,
  );
  const [stagedCover, setStagedCover] = useState<StagedProfileImage | null>(
    null,
  );
  const [textDirty, setTextDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [discardDialogOpen, setDiscardDialogOpen] = useState(false);

  const hasStagedImages = stagedAvatar !== null || stagedCover !== null;
  const hasUnsavedChanges = textDirty || hasStagedImages;

  const clearStagedAvatar = () => {
    if (stagedAvatar?.kind === "file") {
      URL.revokeObjectURL(stagedAvatar.previewUrl);
    }
    setStagedAvatar(null);
  };
  const clearStagedCover = () => {
    if (stagedCover?.kind === "file") {
      URL.revokeObjectURL(stagedCover.previewUrl);
    }
    setStagedCover(null);
  };

  const goToProfile = () => router.push("/profile");
  const attemptLeave = () => {
    if (isSaving) return;
    if (hasUnsavedChanges) {
      setDiscardDialogOpen(true);
      return;
    }
    goToProfile();
  };

  // Warn on tab close / reload while there are unsaved changes. In-app
  // navigation away is guarded separately by attemptLeave.
  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [hasUnsavedChanges]);

  if (isLoading) return <ProfileSkeleton />;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <PageHeader
        title="Edit profile"
        subtitle="Update your personal details and password."
        actions={
          <Button asChild variant="ghost">
            <Link
              href="/profile"
              onClick={(event) => {
                event.preventDefault();
                attemptLeave();
              }}
            >
              <ArrowLeft className="size-4" />
              Back to profile
            </Link>
          </Button>
        }
      />

      {profile ? (
        <>
          <ImagesCard
            profile={profile}
            stagedAvatar={stagedAvatar}
            stagedCover={stagedCover}
            onStageAvatarChange={setStagedAvatar}
            onStageCoverChange={setStagedCover}
            disabled={isSaving}
          />
          <ProfileFormCard
            profile={profile}
            stagedAvatar={stagedAvatar}
            stagedCover={stagedCover}
            onClearStagedAvatar={clearStagedAvatar}
            onClearStagedCover={clearStagedCover}
            onDirtyChange={setTextDirty}
            onSavingChange={setIsSaving}
            onSaved={goToProfile}
            onCancel={attemptLeave}
          />
          <PasswordCard />
        </>
      ) : (
        <TableError
          title="Unable to load your profile"
          message="We couldn't load your account details. Check your connection and try again."
          onRetry={() => refetch()}
        />
      )}

      <AlertDialog open={discardDialogOpen} onOpenChange={setDiscardDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard unsaved changes?</AlertDialogTitle>
            <AlertDialogDescription>
              Your profile edits and staged images will be lost if you leave
              this page now.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep editing</AlertDialogCancel>
            <AlertDialogAction onClick={goToProfile} variant="destructive">
              Discard changes
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default EditProfilePage;
