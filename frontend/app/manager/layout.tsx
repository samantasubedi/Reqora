import Navbar from "@/components/others/Navbar";
import { ReactNode } from "react";

const ManagerLayout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <Navbar />
      <main className="flex w-full justify-center px-4 py-6">
        {children}
      </main>
    </div>
  );
};

export default ManagerLayout;
