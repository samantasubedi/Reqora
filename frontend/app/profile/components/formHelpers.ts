import type { T_MutationError } from "@/types/global";

export const labelClass = "text-sm font-medium";
export const errorClass = "text-xs font-medium text-destructive";
export const inputClass = "h-11";

export const getErrorMessage = (error: T_MutationError) =>
  error.response?.data?.message ?? error.message;
