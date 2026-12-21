import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { authKeys } from "./query-keys";
import type { ForceChangePasswordFormData } from "../schemas/force-change-password-schema";
import { LoginData } from "../types/api/login";
import { ServerErrorResponse } from "@/types/api";

export const forceChangePassword = (
  data: ForceChangePasswordFormData
): Promise<LoginData> => {
  return api.post("auth/spa/password/forced-change", data);
};

export const useForceChangePassword = () => {
  const queryClient = useQueryClient();

  return useMutation<
    LoginData,
    ServerErrorResponse,
    ForceChangePasswordFormData
  >({
    mutationFn: (data) => {
      return forceChangePassword(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.all });
    },
  });
};
