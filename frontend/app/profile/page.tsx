"use client";
import Link from "next/link";
import {
  Building2,
  CalendarDays,
  Mail,
  MapPin,
  Network,
  Pencil,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { TableError } from "@/app/admin/components/TableError";
import PageHeader from "@/app/admin/components/ui/PageHeader";
import StatusBadge from "@/app/admin/components/ui/StatusBadge";
import UserAvatar from "@/components/global/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import CoverImage from "./components/CoverImage";
import ProfileSkeleton from "./components/ProfileSkeleton";
import ProfileStatCards from "./components/ProfileStatCards";
import { useProfile } from "./hooks/profileHooks";

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

const DetailRow = ({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string | null | undefined;
}) => (
  <div className="flex items-start gap-3">
    <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium break-words">{value || "Not set"}</dd>
    </div>
  </div>
);

const ProfilePage = () => {
  const { data: profile, isLoading, refetch } = useProfile();

  if (isLoading) return <ProfileSkeleton />;

  if (!profile) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
        <TableError
          title="Unable to load your profile"
          message="We couldn't load your account details. Check your connection and try again."
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <PageHeader
        title="My profile"
        subtitle="Your account details and activity at a glance."
      />

      <Card className="gap-0 overflow-hidden py-0">
        <CoverImage className="h-28 sm:h-36" coverUrl={profile.coverUrl} />
        <CardContent className="flex flex-col gap-4 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-end">
            <UserAvatar
              name={profile.username}
              avatarUrl={profile.avatarUrl}
              className="-mt-12 size-28 border-4 border-card text-3xl"
            />
            <div className="min-w-0 space-y-2 sm:pt-4">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight break-words">
                  {profile.username}
                </h2>
                <p className="text-sm break-all text-muted-foreground">
                  {profile.email}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <StatusBadge status={profile.role ?? "No role"} />
                {profile.departmentName && (
                  <Badge variant="outline">{profile.departmentName}</Badge>
                )}
              </div>
            </div>
          </div>
          <Button asChild>
            <Link href="/profile/edit">
              <Pencil className="size-4" />
              Edit profile
            </Link>
          </Button>
        </CardContent>
      </Card>

      {!profile.companyId && (
        <Card>
          <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <h2 className="font-semibold">You&apos;re not in a company yet</h2>
              <p className="text-sm text-muted-foreground">
                Create a company or join one to start requesting resources.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link href="/getstarted">
                <UserPlus className="size-4" />
                Get started
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      <ProfileStatCards profile={profile} />

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>About</CardTitle>
          </CardHeader>
          <CardContent>
            {profile.description ? (
              <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">
                {profile.description}
              </p>
            ) : (
              <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-6 text-center">
                <p className="text-sm text-muted-foreground">
                  You haven&apos;t added a description yet.
                </p>
                <Button asChild variant="outline" size="sm">
                  <Link href="/profile/edit">Add description</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-4">
              {profile.companyId && (
                <>
                  <DetailRow
                    icon={Building2}
                    label="Company"
                    value={profile.companyName}
                  />
                  <DetailRow
                    icon={Mail}
                    label="Company email"
                    value={profile.companyEmail}
                  />
                  <DetailRow
                    icon={MapPin}
                    label="Address"
                    value={profile.address}
                  />
                  <DetailRow
                    icon={Network}
                    label="Department"
                    value={profile.departmentName}
                  />
                  {profile.joinedAt && (
                    <DetailRow
                      icon={CalendarDays}
                      label="Joined company"
                      value={formatDate(profile.joinedAt)}
                    />
                  )}
                </>
              )}
              <DetailRow
                icon={CalendarDays}
                label="Account created"
                value={formatDate(profile.createdAt)}
              />
            </dl>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ProfilePage;
