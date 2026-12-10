import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import { CurriculumScope } from "../types/api/curriculum";
import { curriculumKeys } from "./query-keys";

type SetScopePrimaryVariables = {
  scopeId: string;
  curriculumId: string;
};

/** Make this scope the primary curriculum for its stage or level. */
export const setScopePrimary = ({
  scopeId,
}: SetScopePrimaryVariables): Promise<CurriculumScope> => {
  return api.post(`curriculum-scopes/${scopeId}/set-primary`, {});
};

/** Mutation hook that promotes a scope; the previous primary is demoted. */
export const useSetScopePrimary = () => {
  const queryClient = useQueryClient();

  return useMutation<
    CurriculumScope,
    ServerErrorResponse,
    SetScopePrimaryVariables
  >({
    mutationFn: (variables) => {
      return setScopePrimary(variables);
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
