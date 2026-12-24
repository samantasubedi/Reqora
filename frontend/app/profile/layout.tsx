"use client";
import { ReactNode } from "react";
import SidebarLayout from "@/app/admin/components/layouts/SidebarLayout";
import EmployeeNavbar from "@/app/employee/components/EmployeeNavbar";
import Navbar from "@/components/others/Navbar";
import ProfileSkeleton from "./components/ProfileSkeleton";
import { useProfile } from "./hooks/profileHooks";

// Every role shares these pages, so show the navigation the user already knows.
const ProfileLayout = ({ children }: { children: ReactNode }) => {
  const { data, isLoading } = useProfile();

  if (isLoading) return <ProfileSkeleton />;

  if (data?.role === "admin") return <SidebarLayout>{children}</SidebarLayout>;

  return (
    <div className="min-h-svh w-full bg-background">
      {data?.role === "employee" ? <EmployeeNavbar /> : <Navbar />}
      <main>{children}</main>
    </div>
  );
};

export default ProfileLayout;
