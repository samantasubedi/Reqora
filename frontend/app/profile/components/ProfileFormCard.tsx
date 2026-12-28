"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import { toast } from "react-toastify";
import { TriangleAlert, UserRound } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type {
  Profile,
  UpdateProfileResponse,
} from "../apis/profileApi";
import {
  useRemoveAvatar,
  useRemoveCover,
  useUpdateProfile,
  useUploadAvatar,
  useUploadCover,
} from "../hooks/profileHooks";
import type { StagedProfileImage } from "../types";
import type { T_MutationError } from "@/types/global";
import {
  errorClass,
  getErrorMessage,
  inputClass,
  labelClass,
} from "./formHelpers";

const MAX_DESCRIPTION_LENGTH = 2000;

const profileSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, "Username is required")
    .min(3, "Username must be at least 3 characters"),
  email: z.email("Please enter a valid email"),
  description: z
    .string()
    .max(
      MAX_DESCRIPTION_LENGTH,
      `Description must be at most ${MAX_DESCRIPTION_LENGTH} characters`,
    ),
});
type ProfileValues = z.infer<typeof profileSchema>;


type ProfileFormCardProps = {
  profile: Profile;
  stagedAvatar: StagedProfileImage | null;
  stagedCover: StagedProfileImage | null;
  onClearStagedAvatar: () => void;
  onClearStagedCover: () => void;
  onDirtyChange?: (isDirty: boolean) => void;
  onSavingChange?: (isSaving: boolean) => void;
  onSaved?: () => void;
  onCancel?: () => void;
};

const ProfileFormCard = ({
  profile,
  stagedAvatar,
  stagedCover,
  onClearStagedAvatar,
  onClearStagedCover,
  onDirtyChange,
  onSavingChange,
  onSaved,
  onCancel,
}: ProfileFormCardProps) => {
  const router = useRouter();
  const updateProfile = useUpdateProfile();
  const uploadAvatar = useUploadAvatar();
  const removeAvatar = useRemoveAvatar();
  const uploadCover = useUploadCover();
  const removeCover = useRemoveCover();
  const [isSaving, setIsSaving] = useState(false);

  const changeSaving = (saving: boolean) => {
    setIsSaving(saving);
    onSavingChange?.(saving);
  };
  const {
    register,
    handleSubmit,
    reset,
    setError,
    control,
    formState: { errors, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      username: profile.username,
      email: profile.email,
      description: profile.description ?? "",
    },
  });

  // Depend on the fields, not the profile object: changing the photo refetches
  // the profile and must not discard unsaved edits.
  const { username, email, description } = profile;
  useEffect(() => {
    reset({ username, email, description: description ?? "" });
  }, [username, email, description, reset]);

  // Lets the page guard navigation while there are unsaved text edits.
  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  const hasStagedImages = stagedAvatar !== null || stagedCover !== null;

  const values = useWatch({ control });
  const willSignOut =
    values.username?.trim() !== username || values.email !== email;

  const onSubmit = async (values: ProfileValues) => {
    if (isSaving) return;
    changeSaving(true);
    const failedLabels: string[] = [];

    const runImageOperation = async (
      label: string,
      operation: () => Promise<unknown>,
      onSuccessClear: () => void,
      successMessage: string,
    ) => {
      try {
        await operation();
        onSuccessClear();
        toast.success(successMessage);
      } catch (error) {
        failedLabels.push(label);
        toast.error(getErrorMessage(error as T_MutationError));
      }
    };

    try {
      // Images first, text last: a username/email change clears the session,
      // so it must run only after every image operation has been attempted.
      if (stagedAvatar?.kind === "file") {
        const file = stagedAvatar.file;
        await runImageOperation(
          "Avatar",
          () => uploadAvatar.mutateAsync(file),
          onClearStagedAvatar,
          "Avatar updated",
        );
      } else if (stagedAvatar?.kind === "remove") {
        await runImageOperation(
          "Avatar",
          () => removeAvatar.mutateAsync(),
          onClearStagedAvatar,
          "Avatar removed",
        );
      }

      if (stagedCover?.kind === "file") {
        const file = stagedCover.file;
        await runImageOperation(
          "Cover image",
          () => uploadCover.mutateAsync(file),
          onClearStagedCover,
          "Cover image updated",
        );
      } else if (stagedCover?.kind === "remove") {
        await runImageOperation(
          "Cover image",
          () => removeCover.mutateAsync(),
          onClearStagedCover,
          "Cover image removed",
        );
      }

      let textResponse: UpdateProfileResponse | null = null;
      if (isDirty) {
        try {
          textResponse = await updateProfile.mutateAsync(values);
        } catch (error) {
          const mutationError = error as T_MutationError;
          const message = getErrorMessage(mutationError);
          failedLabels.push("Profile details");
          if (mutationError.response?.data?.code === "DUPLICATE_USERNAME") {
            setError("username", { message });
          }
          if (mutationError.response?.data?.code === "DUPLICATE_EMAIL") {
            setError("email", { message });
          }
          toast.error(message);
        }
      }

      if (textResponse?.requiresRelogin) {
        toast.success(textResponse.message);
        if (failedLabels.length > 0) {
          toast.warn(
            `${failedLabels.join(", ")} wasn't saved. Please choose it again after logging in.`,
          );
        }
        router.push("/login");
        return;
      }

      if (textResponse) {
        toast.success(textResponse.message);
      }

      if (failedLabels.length === 0) {
        onSaved?.();
      }
    } finally {
      changeSaving(false);
    }
  };

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-2 text-primary">
              <UserRound className="size-5" />
            </div>
            <div>
              <CardTitle>Your profile</CardTitle>
              <CardDescription>
                Update the details tied to your account.
              </CardDescription>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="capitalize">
              {profile.role ?? "No role"}
            </Badge>
            {profile.departmentName && (
              <Badge variant="outline">{profile.departmentName}</Badge>
            )}
            {profile.companyName && (
              <Badge variant="outline">{profile.companyName}</Badge>
            )}
          </div>
        </div>
      </CardHeader>

      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label className={labelClass} htmlFor="username">
              Username
            </label>
            <Input
              id="username"
              {...register("username")}
              className={inputClass}
            />
            {errors.username?.message && (
              <p className={errorClass}>{errors.username.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label className={labelClass} htmlFor="profileEmail">
              Email
            </label>
            <Input
              id="profileEmail"
              type="email"
              {...register("email")}
              className={inputClass}
            />
            {errors.email?.message && (
              <p className={errorClass}>{errors.email.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-2 sm:col-span-2">
            <label className={labelClass} htmlFor="description">
              Description
            </label>
            <Textarea
              id="description"
              {...register("description")}
              rows={4}
              placeholder="Tell your team a little about yourself (optional)"
            />
            {errors.description?.message && (
              <p className={errorClass}>{errors.description.message}</p>
            )}
            <p className="text-right text-xs text-muted-foreground">
              {values.description?.length ?? 0} / {MAX_DESCRIPTION_LENGTH}
            </p>
          </div>

          {willSignOut && (
            <p
              role="status"
              className="flex items-start gap-2 rounded-lg border border-[var(--status-pending-border)] bg-[var(--status-pending-bg)] px-3 py-2.5 text-sm text-[var(--status-pending-text)] sm:col-span-2"
            >
              <TriangleAlert className="mt-0.5 size-4 shrink-0" />
              Saving a new username or email signs you out. You&apos;ll need to
              log in again.
            </p>
          )}
        </CardContent>

        <CardFooter className="mt-6 flex justify-end gap-2 border-t pt-6">
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSaving}
            >
              Cancel
            </Button>
          )}
          <Button
            type="submit"
            disabled={
              isSaving ||
              updateProfile.isPending ||
              (!isDirty && !hasStagedImages)
            }
          >
            {isSaving || updateProfile.isPending ? "Saving..." : "Save profile"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
};

export default ProfileFormCard;
