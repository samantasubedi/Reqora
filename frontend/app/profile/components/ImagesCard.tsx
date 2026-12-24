import { Camera, ImagePlus } from "lucide-react";
import UserAvatar from "@/components/global/UserAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Profile } from "../apis/profileApi";
import CoverImage from "./CoverImage";

// TODO: enable both buttons once Cloudinary uploads are integrated.
const ImagesCard = ({ profile }: { profile: Profile }) => {
  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className="relative">
        <CoverImage className="h-32 sm:h-40" />
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled
          className="absolute top-3 right-3"
        >
          <ImagePlus className="size-4" />
          Upload cover
        </Button>
      </div>
      <CardContent className="flex flex-col gap-4 pb-6 sm:flex-row sm:items-end">
        <UserAvatar
          name={profile.username}
          avatarUrl={profile.avatarUrl}
          className="relative -mt-12 size-24 border-4 border-card text-2xl"
        />
        <div className="flex-1 space-y-1 sm:pt-4">
          <h2 className="leading-none font-semibold">Profile images</h2>
          <p className="text-sm text-muted-foreground">
            Photo and cover uploads are coming soon.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          disabled
          className="self-start sm:self-end"
        >
          <Camera className="size-4" />
          Upload photo
        </Button>
      </CardContent>
    </Card>
  );
};

export default ImagesCard;
