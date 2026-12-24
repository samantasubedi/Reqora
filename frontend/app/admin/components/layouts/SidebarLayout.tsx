import ThemeToggler from "@/components/global/ThemeToggler";
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import Image from "next/image";
import Link from "next/link";
import { ReactNode } from "react";
import Sidebarmenu from "../Sidebarmenu";

const SidebarLayout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="flex min-h-svh w-full">
      <Sidebarmenu />
      <SidebarTrigger className="sticky top-3 hidden md:inline-flex" />
      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center gap-2 border-b bg-background/95 px-3 backdrop-blur md:hidden">
          <SidebarTrigger className="size-9" />
          <Link href="/admin/dashboard" aria-label="Admin dashboard">
            <Image
              src="/reqoraLogo.png"
              width={500}
              height={500}
              alt="Reqora logo"
              className="h-9 w-auto"
            />
          </Link>
          <div className="ml-auto">
            <ThemeToggler />
          </div>
        </header>
        <main className="flex-1">{children}</main>
      </SidebarInset>
    </div>
  );
};

export default SidebarLayout;
