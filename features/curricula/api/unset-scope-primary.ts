import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import { CurriculumScope } from "../types/api/curriculum";
import { curriculumKeys } from "./query-keys";

type UnsetScopePrimaryVariables = {
  scopeId: string;
  curriculumId: string;
};

/** Remove the primary flag from a scope. */
export const unsetScopePrimary = ({
  scopeId,
}: UnsetScopePrimaryVariables): Promise<CurriculumScope> => {
  return api.post(`curriculum-scopes/${scopeId}/unset-primary`, {});
};

/** Mutation hook that clears a scope's primary flag. */
export const useUnsetScopePrimary = () => {
  const queryClient = useQueryClient();

  return useMutation<
    CurriculumScope,
    ServerErrorResponse,
    UnsetScopePrimaryVariables
  >({
    mutationFn: (variables) => {
      return unsetScopePrimary(variables);
    },
    onSuccess: (_scope, variables) => {
      queryClient.invalidateQueries({
        queryKey: curriculumKeys.scopes(variables.curriculumId),
      });
      // Refreshes the detail's embedded scopes and the list rows too.
      queryClient.invalidateQueries({ queryKey: curriculumKeys.all });
    },
  });
};
