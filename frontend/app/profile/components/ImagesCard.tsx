"use client";
import { useEffect, useRef } from "react";
import { Camera, ImagePlus } from "lucide-react";
import { toast } from "react-toastify";
import UserAvatar from "@/components/global/UserAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Profile } from "../apis/profileApi";
import type { StagedProfileImage } from "../types";
import CoverImage from "./CoverImage";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
const MAX_COVER_BYTES = 10 * 1024 * 1024;

const getStagedPreview = (staged: StagedProfileImage | null) =>
  staged?.kind === "file" ? staged.previewUrl : null;

type ImagesCardProps = {
  profile: Profile;
  stagedAvatar: StagedProfileImage | null;
  stagedCover: StagedProfileImage | null;
  onStageAvatarChange: (staged: StagedProfileImage | null) => void;
  onStageCoverChange: (staged: StagedProfileImage | null) => void;
  disabled?: boolean;
};

const ImagesCard = ({
  profile,
  stagedAvatar,
  stagedCover,
  onStageAvatarChange,
  onStageCoverChange,
  disabled,
}: ImagesCardProps) => {
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const previewUrlsRef = useRef(new Set<string>());

  useEffect(() => {
    const previewUrls = previewUrlsRef.current;
    return () => {
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
      previewUrls.clear();
    };
  }, []);

  const avatarPreviewUrl = getStagedPreview(stagedAvatar);
  const coverPreviewUrl = getStagedPreview(stagedCover);

  const discardStagedFile = (
    staged: StagedProfileImage | null,
    onStage: (staged: StagedProfileImage | null) => void,
  ) => {
    if (staged?.kind === "file") {
      URL.revokeObjectURL(staged.previewUrl);
      previewUrlsRef.current.delete(staged.previewUrl);
    }
    onStage(null);
  };

  const handlePick = (
    file: File | undefined,
    label: "Avatar" | "Cover image",
    maxBytes: number,
    currentStaged: StagedProfileImage | null,
    onStage: (staged: StagedProfileImage | null) => void,
  ) => {
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      toast.error("Only JPEG, PNG or WebP images are allowed.");
      return;
    }
    if (file.size > maxBytes) {
      toast.error(
        `${label} must be at most ${maxBytes === MAX_AVATAR_BYTES ? "5" : "10"} MB.`,
      );
      return;
    }
    if (currentStaged?.kind === "file") {
      URL.revokeObjectURL(currentStaged.previewUrl);
      previewUrlsRef.current.delete(currentStaged.previewUrl);
    }
    const previewUrl = URL.createObjectURL(file);
    previewUrlsRef.current.add(previewUrl);
    onStage({ kind: "file", file, previewUrl });
  };

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className="relative">
        <CoverImage
          className="h-32 sm:h-40"
          coverUrl={stagedCover?.kind === "remove" ? null : profile.coverUrl}
          previewUrl={coverPreviewUrl}
        />
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="absolute top-3 right-3"
          disabled={disabled}
          onClick={() => coverInputRef.current?.click()}
        >
          <ImagePlus className="size-4" />
          {stagedCover?.kind === "file"
            ? "Change cover image"
            : "Upload cover image"}
        </Button>
        <input
          ref={coverInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(event) => {
            handlePick(
              event.target.files?.[0],
              "Cover image",
              MAX_COVER_BYTES,
              stagedCover,
              onStageCoverChange,
            );
            event.target.value = "";
          }}
        />
      </div>
      <CardContent className="flex flex-col gap-4 pb-6 sm:flex-row sm:items-end">
        {avatarPreviewUrl ? (
          // Staged local file preview; <img> handles blob: object URLs directly.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatarPreviewUrl}
            alt="Staged avatar preview"
            className="relative -mt-12 size-24 shrink-0 rounded-full border-4 border-card object-cover"
          />
        ) : (
          <UserAvatar
            name={profile.username}
            avatarUrl={
              stagedAvatar?.kind === "remove" ? null : profile.avatarUrl
            }
            className="relative -mt-12 size-24 border-4 border-card text-2xl"
          />
        )}
        <div className="flex-1 space-y-2 sm:pt-4">
          <div className="space-y-1">
            <h2 className="leading-none font-semibold">Profile images</h2>
            <p className="text-sm text-muted-foreground">
              JPEG, PNG or WebP — avatar up to 5 MB, cover image up to 10 MB.
              Picked images are only saved when you click Save profile.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled}
              onClick={() => avatarInputRef.current?.click()}
            >
              <Camera className="size-4" />
              {stagedAvatar?.kind === "file" ? "Change avatar" : "Upload avatar"}
            </Button>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(event) => {
                handlePick(
                  event.target.files?.[0],
                  "Avatar",
                  MAX_AVATAR_BYTES,
                  stagedAvatar,
                  onStageAvatarChange,
                );
                event.target.value = "";
              }}
            />
            {stagedAvatar?.kind === "file" && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={disabled}
                onClick={() => discardStagedFile(stagedAvatar, onStageAvatarChange)}
              >
                Discard selection
              </Button>
            )}
            {stagedAvatar?.kind === "remove" ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={disabled}
                onClick={() => onStageAvatarChange(null)}
              >
                Undo remove
              </Button>
            ) : (
              profile.avatarUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={disabled}
                  onClick={() => onStageAvatarChange({ kind: "remove" })}
                >
                  Remove avatar
                </Button>
              )
            )}
            {stagedCover?.kind === "file" && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={disabled}
                onClick={() => discardStagedFile(stagedCover, onStageCoverChange)}
              >
                Discard cover selection
              </Button>
            )}
            {stagedCover?.kind === "remove" ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={disabled}
                onClick={() => onStageCoverChange(null)}
              >
                Undo cover remove
              </Button>
            ) : (
              profile.coverUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={disabled}
                  onClick={() => onStageCoverChange({ kind: "remove" })}
                >
                  Remove cover image
                </Button>
              )
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ImagesCard;
