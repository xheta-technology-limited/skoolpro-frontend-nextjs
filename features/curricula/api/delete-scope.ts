import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import { curriculumKeys } from "./query-keys";

type DeleteScopeVariables = {
  scopeId: string;
  curriculumId: string;
};

/** Remove a scope from a curriculum. */
export const deleteScope = ({
  scopeId,
}: DeleteScopeVariables): Promise<null> => {
  return api.delete(`curriculum-scopes/${scopeId}`);
};

/** Mutation hook that removes a scope and refreshes the curriculum's scopes. */
export const useDeleteScope = () => {
  const queryClient = useQueryClient();

  return useMutation<null, ServerErrorResponse, DeleteScopeVariables>({
    mutationFn: deleteScope,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: curriculumKeys.scopes(variables.curriculumId),
      });
      // Refreshes the detail's embedded scopes, the tab count and the list rows.
      queryClient.invalidateQueries({ queryKey: curriculumKeys.all });
    },
  });
};
