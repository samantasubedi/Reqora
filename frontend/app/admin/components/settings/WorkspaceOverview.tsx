"use client";
import {
  Briefcase,
  CalendarDays,
  Network,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCompany, useDepartments } from "../../hooks/companyHooks";

const Fact = ({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
}) => (
  <div className="flex items-center gap-3">
    <div className="rounded-lg bg-muted p-2 text-muted-foreground">
      <Icon className="size-4" />
    </div>
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="truncate text-sm font-semibold capitalize">{value}</dd>
    </div>
  </div>
);

const WorkspaceOverview = () => {
  const { data: companyData, isLoading } = useCompany();
  const { data: departmentData } = useDepartments();

  if (isLoading) return <Skeleton className="h-40 w-full rounded-xl" />;

  // The tabs below already show an error with a retry button.
  const company = companyData?.data;
  if (!company) return null;

  return (
    <Card className="shadow-sm">
      <CardContent className="space-y-6">
        <div className="flex items-center gap-4">
          <div
            aria-hidden
            className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-primary to-primary/70 text-xl font-bold text-primary-foreground"
          >
            {company.companyName[0]?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-xl font-semibold tracking-tight">
              {company.companyName}
            </h2>
            <p className="truncate text-sm text-muted-foreground">
              {company.email}
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-4 border-t pt-6 lg:grid-cols-4">
          <Fact
            icon={Briefcase}
            label="Industry"
            value={company.industry ?? "Not set"}
          />
          <Fact icon={Users} label="Company size" value={company.size} />
          <Fact
            icon={Network}
            label="Departments"
            value={departmentData?.departments.length ?? "—"}
          />
          <Fact
            icon={CalendarDays}
            label="Created"
            value={new Date(company.createdAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
            })}
          />
        </dl>
      </CardContent>
    </Card>
  );
};

export default WorkspaceOverview;
