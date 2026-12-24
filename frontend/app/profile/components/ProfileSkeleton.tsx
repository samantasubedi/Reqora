import { Skeleton } from "@/components/ui/skeleton";

const ProfileSkeleton = () => {
  return (
    <div
      role="status"
      aria-label="Loading profile"
      className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 sm:px-6"
    >
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-56 w-full rounded-xl" />
      <div className="grid gap-4 sm:grid-cols-3">
        <Skeleton className="h-32 rounded-xl" />
        <Skeleton className="h-32 rounded-xl" />
        <Skeleton className="h-32 rounded-xl" />
      </div>
      <Skeleton className="h-48 w-full rounded-xl" />
    </div>
  );
};

export default ProfileSkeleton;
