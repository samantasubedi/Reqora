"use client";
import { useEffect } from "react";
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
import type { Profile } from "../apis/profileApi";
import { useUpdateProfile } from "../hooks/profileHooks";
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
  onSaved?: () => void;
  onCancel?: () => void;
};

const ProfileFormCard = ({
  profile,
  onSaved,
  onCancel,
}: ProfileFormCardProps) => {
  const router = useRouter();
  const updateProfile = useUpdateProfile();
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

  const values = useWatch({ control });
  const willSignOut =
    values.username?.trim() !== username || values.email !== email;

  const onSubmit = (values: ProfileValues) => {
    updateProfile.mutate(values, {
      onSuccess: (response) => {
        toast.success(response.message);
        if (response.requiresRelogin) {
          router.push("/login");
          return;
        }
        onSaved?.();
      },
      onError: (error) => {
        const message = getErrorMessage(error);
        const code = error.response?.data?.code;
        if (code === "DUPLICATE_USERNAME") setError("username", { message });
        if (code === "DUPLICATE_EMAIL") setError("email", { message });
        toast.error(message);
      },
    });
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
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={updateProfile.isPending || !isDirty}>
            {updateProfile.isPending ? "Saving..." : "Save profile"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
};

export default ProfileFormCard;
