import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type StatCardTone =
  | "default"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral";

type StatCardProps = {
  title: string;
  number: number | string;
  IconName?: LucideIcon;
  subtext?: string;
  tone?: StatCardTone;
  highlighted?: boolean;
  // Deprecated rainbow props — ignored, kept for incremental migration
  bgColor?: string;
  textColor?: string;
  borderColor?: string;
};

const toneBar: Record<StatCardTone, string> = {
  default: "bg-primary",
  success: "bg-[var(--status-success-text)]",
  warning: "bg-[var(--status-pending-text)]",
  danger: "bg-[var(--status-danger-text)]",
  info: "bg-[var(--status-info-text)]",
  neutral: "bg-[var(--status-neutral-text)]",
};

const toneChip: Record<StatCardTone, string> = {
  default: "bg-muted text-muted-foreground",
  success:
    "bg-[var(--status-success-bg)] text-[var(--status-success-text)]",
  warning:
    "bg-[var(--status-pending-bg)] text-[var(--status-pending-text)]",
  danger: "bg-[var(--status-danger-bg)] text-[var(--status-danger-text)]",
  info: "bg-[var(--status-info-bg)] text-[var(--status-info-text)]",
  neutral:
    "bg-[var(--status-neutral-bg)] text-[var(--status-neutral-text)]",
};

const StatCard = ({
  title,
  number,
  IconName,
  subtext,
  tone = "default",
  highlighted = false,
}: StatCardProps) => {
  return (
    <Card
      className={cn(
        "relative h-full gap-3 overflow-hidden py-4 sm:gap-6 sm:py-6",
        highlighted && "border-primary/40"
      )}
    >
      <div
        aria-hidden
        className={cn("absolute inset-y-0 left-0 w-1", toneBar[tone])}
      />
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-0 pl-5 sm:pb-2">
        <div className="space-y-1">
          <CardTitle className="text-xs font-medium text-muted-foreground min-[360px]:text-sm">
            {title}
          </CardTitle>
        </div>
        {IconName && (
          <div
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-9 sm:w-9",
              toneChip[tone]
            )}
          >
            <IconName className="h-4 w-4" />
          </div>
        )}
      </CardHeader>
      <CardContent className="pl-5">
        <div className="text-2xl font-bold sm:text-3xl tracking-tight text-foreground">
          {number}
        </div>
        {subtext && (
          <p className="mt-1 text-xs text-muted-foreground">{subtext}</p>
        )}
      </CardContent>
    </Card>
  );
};

export default StatCard;
