import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ClipboardList,
  FilePlus2,
  PackagePlus,
  ScrollText,
  UserPlus,
  Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { logCategory, logEntryType } from "../apis/logApi";
import TableEmpty from "./emptyStates/TableEmpty";
import PaginationControls from "./PaginationControls";
import StatusBadge from "./ui/StatusBadge";
import { TableError } from "./TableError";

const actionIcon: Record<string, LucideIcon> = {
  "Resource Added": PackagePlus,
  "Resource Assigned": ClipboardList,
  "Resource Under Maintenance": Wrench,
  "Request Created": FilePlus2,
  "Request Approved": ClipboardList,
  "Request Rejected": ClipboardList,
  "Request Cancelled": ScrollText,
  "Request Forwarded": ScrollText,
  "User Joined": UserPlus,
  "Invitation Sent": UserPlus,
  "Invitation Used": UserPlus,
};

const tabConfig: { value: "all" | logCategory; label: string }[] = [
  { value: "all", label: "All Activity" },
  { value: "resource", label: "Resource Activity" },
  { value: "request", label: "Request History" },
  { value: "onboarding", label: "Onboarding" },
];

const LogsTable = ({
  logs,
  isLoading,
  isError = false,
  onRetry,
  totalPages,
  currentPage,
  onPageChange,
}: {
  logs?: logEntryType[];
  isLoading: boolean;
  isError?: boolean;
  onRetry?: () => void;
  totalPages: number;
  currentPage: number;
  onPageChange: (page: number) => void;
}) => {
  const [activeTab, setActiveTab] = useState<"all" | logCategory>("all");

  const filteredLogs =
    activeTab === "all" ? logs : logs?.filter((log) => log.category === activeTab);

  return (
    <div className="space-y-4">
      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as "all" | logCategory)}
      >
        <TabsList>
          {tabConfig.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, index) => (
            <div
              key={index}
              className="h-16 animate-pulse rounded-xl border bg-card"
            />
          ))}
        </div>
      ) : isError ? (
        <TableError onRetry={onRetry ?? (() => {})} />
      ) : filteredLogs && filteredLogs.length > 0 ? (
        <Card>
          <CardContent className="pt-6">
            <ul className="space-y-1">
              {filteredLogs.map((log) => {
                const ActionIcon = actionIcon[log.action] ?? ScrollText;
                return (
                  <li
                    key={log.id}
                    className="flex items-start gap-3 rounded-lg px-1 py-3 sm:gap-4 sm:px-3 transition-colors hover:bg-muted/50"
                  >
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted">
                      <ActionIcon className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:flex-row sm:gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold">
                          {log.action}
                        </span>
                        <StatusBadge status={log.category} />
                      </div>
                      <p className="mt-0.5 text-sm break-words sm:truncate text-muted-foreground">
                        {log.description}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-baseline gap-x-2 sm:block sm:text-right">
                      <p className="text-sm font-medium">
                        {log.actor ?? "System"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(log.timestamp).toLocaleString()}
                      </p>
                    </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <table className="w-full">
              <tbody>
                <TableEmpty
                  colSpan={1}
                  header="No activity here yet"
                  headerIcon={ScrollText}
                />
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {!isLoading &&
        !isError &&
        filteredLogs &&
        filteredLogs.length > 0 &&
        totalPages > 1 && (
        <PaginationControls
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
};

export default LogsTable;