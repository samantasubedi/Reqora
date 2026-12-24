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
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-tr from-primary to-primary/70 text-xs font-bold tracking-wide text-primary-foreground",
        className,
      )}
    >
      {avatarUrl && hasPhoto ? (
        // next/image needs the image host allowed in next.config.ts first.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={avatarUrl}
          alt={`${name || "User"}'s profile photo`}
          className="size-full object-cover"
        />
      ) : (
        <span aria-hidden>{getInitials(name) || "U"}</span>
      )}
    </span>
  );
};

export default UserAvatar;
