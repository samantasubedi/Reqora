import {
  Boxes,
  CircleCheck,
  ClipboardCheck,
  ClipboardList,
  Clock,
  PackageCheck,
  type LucideIcon,
} from "lucide-react";
import StatCard, { type StatCardTone } from "@/app/admin/components/StatCard";
import type { Profile, ProfileStats } from "../apis/profileApi";

type StatItem = {
  key: keyof ProfileStats;
  title: string;
  icon: LucideIcon;
  tone: StatCardTone;
};

const assigned: StatItem = {
  key: "assignedItems",
  title: "Items assigned to you",
  icon: PackageCheck,
  tone: "success",
};
const requested: StatItem = {
  key: "totalRequests",
  title: "Requests made",
  icon: ClipboardList,
  tone: "info",
};
const pending: StatItem = {
  key: "pendingRequests",
  title: "Pending requests",
  icon: Clock,
  tone: "warning",
};
const approved: StatItem = {
  key: "approvedRequests",
  title: "Approved requests",
  icon: CircleCheck,
  tone: "success",
};
const reviewed: StatItem = {
  key: "reviewedRequests",
  title: "Requests reviewed",
  icon: ClipboardCheck,
  tone: "info",
};
const added: StatItem = {
  key: "addedResources",
  title: "Resources added",
  icon: Boxes,
  tone: "success",
};

const statsByRole: Record<NonNullable<Profile["role"]>, StatItem[]> = {
  admin: [added, reviewed],
  manager: [reviewed, requested, assigned],
  employee: [assigned, requested, pending, approved],
};

const ProfileStatCards = ({ profile }: { profile: Profile }) => {
  if (!profile.role || !profile.stats) return null;
  const { stats } = profile;

  return (
    <section
      aria-label="Your activity"
      className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,13rem),1fr))]"
    >
      {statsByRole[profile.role].map((item) => (
        <StatCard
          key={item.key}
          title={item.title}
          number={stats[item.key]}
          IconName={item.icon}
          tone={item.tone}
        />
      ))}
    </section>
  );
};

export default ProfileStatCards;
