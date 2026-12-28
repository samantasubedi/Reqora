import Image from "next/image";
import { cn } from "@/lib/utils";

const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase())
    .join("")
    .slice(0, 2);

type UserAvatarProps = {
  name: string;
  avatarUrl?: string | null;
  className?: string;
};

const UserAvatar = ({ name, avatarUrl, className }: UserAvatarProps) => {
  // Photos are hosted elsewhere, so anything but a full URL shows the initials.
  const hasPhoto = avatarUrl?.startsWith("https://");

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-tr from-primary to-primary/70 text-xs font-bold tracking-wide text-primary-foreground",
        className,
      )}
    >
      {avatarUrl && hasPhoto ? (
        <Image
          fill
          src={avatarUrl}
          alt={`${name || "User"}'s avatar`}
          sizes="(max-width: 640px) 96px, 112px"
          className="object-cover"
        />
      ) : (
        <span aria-hidden>{getInitials(name) || "U"}</span>
      )}
    </span>
  );
};

export default UserAvatar;
