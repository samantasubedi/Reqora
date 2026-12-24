"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { TableError } from "@/app/admin/components/TableError";
import PageHeader from "@/app/admin/components/ui/PageHeader";
import { Button } from "@/components/ui/button";
import ImagesCard from "../components/ImagesCard";
import PasswordCard from "../components/PasswordCard";
import ProfileFormCard from "../components/ProfileFormCard";
import ProfileSkeleton from "../components/ProfileSkeleton";
import { useProfile } from "../hooks/profileHooks";

const EditProfilePage = () => {
  const router = useRouter();
  const { data: profile, isLoading, refetch } = useProfile();
  const goToProfile = () => router.push("/profile");

  if (isLoading) return <ProfileSkeleton />;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <PageHeader
        title="Edit profile"
        subtitle="Update your personal details and password."
        actions={
          <Button asChild variant="ghost">
            <Link href="/profile">
              <ArrowLeft className="size-4" />
              Back to profile
            </Link>
          </Button>
        }
      />

      {profile ? (
        <>
          <ImagesCard profile={profile} />
          <ProfileFormCard
            profile={profile}
            onSaved={goToProfile}
            onCancel={goToProfile}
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
    </div>
  );
};

export default EditProfilePage;
