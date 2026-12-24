import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LoginApi, RegisterApi } from "../apis/authApi";
import { T_MutationError } from "@/types/global";

export const useLogin = () => {
  const queryClient = useQueryClient();
  return useMutation<
    Awaited<ReturnType<typeof LoginApi>>,
    T_MutationError,
    Parameters<typeof LoginApi>[0]
  >({
    mutationFn: LoginApi,
    // Drop anything cached for the account that was signed in before.
    onSuccess: () => queryClient.removeQueries(),
  });
};
export const useRegister = () => {
  return useMutation
  <
    Awaited<ReturnType<typeof RegisterApi>>,
    T_MutationError,
    Parameters<typeof RegisterApi>[0]
  >({
    mutationFn: RegisterApi,
  });
};
