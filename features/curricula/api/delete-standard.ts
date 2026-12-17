import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import { standardSetKeys, syllabusVersionKeys } from "./query-keys";

type DeleteStandardVariables = {
  standardId: string;
};

/**
 * Remove a standard from a school set. The API refuses to delete a standard
 * that still has children or is linked to learning objectives.
 */
export const deleteStandard = ({
  standardId,
}: DeleteStandardVariables): Promise<null> => {
  return api.delete(`standards/${standardId}`);
};

/** Mutation hook that removes a standard and refreshes the set and coverage. */
export const useDeleteStandard = () => {
  const queryClient = useQueryClient();

  return useMutation<null, ServerErrorResponse, DeleteStandardVariables>({
    mutationFn: deleteStandard,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: standardSetKeys.all });
      queryClient.invalidateQueries({
        queryKey: syllabusVersionKeys.coverageAll,
      });
    },
  });
};
