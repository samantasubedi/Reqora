"use client";
import {
  Building2,
  Network,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import PageHeader from "@/app/admin/components/ui/PageHeader";
import CompanyProfileForm from "@/app/admin/components/settings/CompanyProfileForm";
import DangerZone from "@/app/admin/components/settings/DangerZone";
import DepartmentsSettings from "@/app/admin/components/settings/DepartmentsSettings";
import WorkspaceOverview from "@/app/admin/components/settings/WorkspaceOverview";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const SECTIONS: { value: string; label: string; icon: LucideIcon }[] = [
  { value: "company", label: "Company", icon: Building2 },
  { value: "departments", label: "Departments", icon: Network },
  { value: "danger", label: "Danger zone", icon: TriangleAlert },
];

const Page = () => {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6">
      <PageHeader
        title="Settings"
        subtitle="Manage your company profile, departments and workspace."
      />

      <WorkspaceOverview />

      <Tabs defaultValue="company" className="gap-6">
        <TabsList
          variant="line"
          className="h-auto! w-full justify-start overflow-x-auto border-b p-0 [scrollbar-width:none]"
        >
          {SECTIONS.map(({ value, label, icon: Icon }) => (
            <TabsTrigger
              key={value}
              value={value}
              className="flex-none cursor-pointer px-3 py-3 after:bottom-0! after:bg-primary data-[state=active]:text-primary sm:px-4 dark:data-[state=active]:text-primary"
            >
              <Icon className="hidden sm:block" />
              {label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="company">
          <CompanyProfileForm />
        </TabsContent>
        <TabsContent value="departments">
          <DepartmentsSettings />
        </TabsContent>
        <TabsContent value="danger">
          <DangerZone />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Page;
