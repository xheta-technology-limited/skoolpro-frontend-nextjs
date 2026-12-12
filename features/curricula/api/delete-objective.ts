import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import { syllabusKeys } from "./query-keys";

type DeleteObjectiveVariables = {
  objectiveId: string;
};

/** Remove an objective. The rest on its topic are renumbered. */
export const deleteObjective = ({
  objectiveId,
}: DeleteObjectiveVariables): Promise<null> => {
  return api.delete(`learning-objectives/${objectiveId}`);
};

/** Mutation hook that removes an objective and refreshes the version tree. */
export const useDeleteObjective = () => {
  const queryClient = useQueryClient();

  return useMutation<null, ServerErrorResponse, DeleteObjectiveVariables>({
    mutationFn: deleteObjective,
    onSuccess: () => {
      // Covers the version's tree and objective counts.
      queryClient.invalidateQueries({ queryKey: syllabusKeys.all });
    },
  });
};
