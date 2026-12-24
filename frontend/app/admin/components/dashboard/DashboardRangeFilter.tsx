"use client";

import { useState } from "react";
import { ChevronDown, X } from "lucide-react";
import type { DateRange } from "react-day-picker";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

import {
  formatCustomRange,
  type DashboardDateRange,
  type DashboardRangePreset,
} from "./dateRange";

const presets: Array<{
  value: DashboardRangePreset;
  label: string;
  shortLabel: string;
}> = [
  { value: "week", label: "This week", shortLabel: "Week" },
  { value: "month", label: "This month", shortLabel: "Month" },
  { value: "year", label: "This year", shortLabel: "Year" },
  { value: "all", label: "All time", shortLabel: "All" },
];

const tabClassName = (active: boolean) =>
  cn(
    "cursor-pointer flex-1 rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap sm:flex-none sm:px-3 sm:py-1.5 sm:text-sm transition-colors",
    active
      ? "bg-background text-foreground shadow-sm"
      : "text-muted-foreground hover:text-foreground",
  );

type DashboardRangeFilterProps = {
  preset: DashboardRangePreset;
  customRange?: DashboardDateRange;
  isCustomOpen: boolean;
  onCustomOpenChange: (open: boolean) => void;
  onSelectPreset: (preset: DashboardRangePreset) => void;
  onSelectCustomRange: (range: DashboardDateRange) => void;
  onClearCustomRange: () => void;
};

export const DashboardRangeFilter = ({
  preset,
  customRange,
  isCustomOpen,
  onCustomOpenChange,
  onSelectPreset,
  onSelectCustomRange,
  onClearCustomRange,
}: DashboardRangeFilterProps) => {
  const today = new Date();
  const isMobile = useIsMobile();
  const monthsShown = isMobile ? 1 : 2;
  const [draftRange, setDraftRange] = useState<DateRange | undefined>(
    customRange,
  );

  const handleOpenChange = (open: boolean) => {
    if (open) setDraftRange(customRange);
    onCustomOpenChange(open);
  };

  const draftFrom = draftRange?.from;
  const draftTo = draftRange?.to;
  const canApply = Boolean(draftFrom && draftTo);

  const handleApply = () => {
    if (!draftFrom || !draftTo) return;
    onSelectCustomRange({ from: draftFrom, to: draftTo });
  };

  return (
    <div
      role="group"
      aria-label="Date range"
      className="flex w-full items-center gap-0.5 rounded-lg border bg-muted p-0.5 sm:inline-flex sm:w-auto sm:flex-wrap sm:gap-1 sm:p-1"
    >
      {presets.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={preset === option.value}
          aria-label={option.label}
          onClick={() => onSelectPreset(option.value)}
          className={tabClassName(preset === option.value)}
        >
          <span className="sm:hidden">{option.shortLabel}</span>
          <span className="hidden sm:inline">{option.label}</span>
        </button>
      ))}

      <Popover open={isCustomOpen} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-pressed={preset === "custom"}
            className={cn(
              tabClassName(preset === "custom"),
              "inline-flex items-center justify-center gap-1",
            )}
          >
            Custom
            <ChevronDown className="size-3.5" />
          </button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-auto max-w-[calc(100vw-2rem)] p-0">
          <div className="flex items-center justify-between gap-4 border-b px-3 py-2">
            <span className="text-sm font-medium">Custom range</span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-7"
              aria-label="Close custom date range"
              onClick={() => onCustomOpenChange(false)}
            >
              <X className="size-4" />
            </Button>
          </div>

          <div className="max-w-[calc(100vw-2rem)] overflow-x-auto">
            <Calendar
              mode="range"
              selected={draftRange}
              onSelect={setDraftRange}
              numberOfMonths={monthsShown}
              defaultMonth={
                customRange?.from ??
                new Date(today.getFullYear(), today.getMonth() - (monthsShown - 1), 1)
              }
              disabled={{ after: today }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t p-3">
            <span className="text-sm text-muted-foreground">
              {draftFrom && draftTo
                ? formatCustomRange({ from: draftFrom, to: draftTo })
                : draftFrom
                  ? "Select an end date"
                  : "Select a start and end date"}
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setDraftRange(undefined);
                  onClearCustomRange();
                }}
                disabled={!draftFrom && !customRange}
              >
                Clear
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleApply}
                disabled={!canApply}
              >
                Apply
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};
