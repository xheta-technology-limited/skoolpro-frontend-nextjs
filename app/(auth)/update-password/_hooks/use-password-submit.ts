import { useForceChangePassword } from "@/features/auth/api/force-change-password";
import { useResetPassword } from "@/features/auth/api/forgot-password";
import { useResetPasswordStore } from "@/features/auth/auth-store";
import { useUserStore } from "@/features/user/user.store";
import { toast } from "sonner";
import { passwordForm } from "../types";

// use-password-submit.ts
const TOKEN_KEY = "password-reset-token";

export function usePasswordSubmit(forced: boolean, onSuccess: () => void) {
  const updateUserData = useUserStore((s) => s.updateData);
  const resetData = useResetPasswordStore((s) => s.data);
  const reset = useResetPassword();
  const forceChange = useForceChangePassword();

  const submit = (data: passwordForm) => {
    if (!forced) {
      reset.mutate({ ...data, ...resetData }, { onSuccess });
      return;
    }

    const token = sessionStorage.getItem(TOKEN_KEY);
    if (!token) {
      toast.error(
        "Password reset session expired or invalid. Please log in again."
      );
      return;
    }

    forceChange.mutate(
      { ...data, password_change_token: token },
      {
        onSuccess: (res) => {
          sessionStorage.removeItem(TOKEN_KEY);
          updateUserData(res);
          onSuccess();
        },
      }
    );
  };

  return { submit, isPending: reset.isPending || forceChange.isPending };
}
