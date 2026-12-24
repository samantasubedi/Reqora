import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  changePasswordApi,
  fetchProfileApi,
  updateProfileApi,
} from "../apis/profileApi";
import type { UpdateProfileResponse } from "../apis/profileApi";
import { T_MutationError } from "@/types/global";

const profileQueryKey = ["profile"];

export const useProfile = ({ enabled = true }: { enabled?: boolean } = {}) => {
  return useQuery({
    queryFn: fetchProfileApi,
    queryKey: profileQueryKey,
    enabled,
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  return useMutation<
    UpdateProfileResponse,
    T_MutationError,
    { username?: string; email?: string; description?: string }
  >({
    mutationFn: updateProfileApi,
    onSuccess: (data) => {
      // The session has just been cleared, so a refetch would only return 401.
      if (data.requiresRelogin) return;
      return queryClient.invalidateQueries({ queryKey: profileQueryKey });
    },
  });
};

export const useChangePassword = () => {
  return useMutation<
    Awaited<ReturnType<typeof changePasswordApi>>,
    T_MutationError,
    { currentPassword: string; newPassword: string }
  >({
    mutationFn: changePasswordApi,
  });
};
