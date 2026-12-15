import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import {
  standardCatalogueKeys,
  standardSetKeys,
  syllabusVersionKeys,
} from "./query-keys";

type DeleteStandardSetVariables = {
  standardSetId: string;
};

/**
 * Remove a school set with every standard in it. The API refuses when shipped,
 * or when objectives link to standards in the set.
 */
export const deleteStandardSet = ({
  standardSetId,
}: DeleteStandardSetVariables): Promise<null> => {
  return api.delete(`standard-sets/${standardSetId}`);
};

/** Mutation hook that removes a set and refreshes sets, catalogues, coverage. */
export const useDeleteStandardSet = () => {
  const queryClient = useQueryClient();

  return useMutation<null, ServerErrorResponse, DeleteStandardSetVariables>({
    mutationFn: deleteStandardSet,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: standardSetKeys.all });
      // The catalogue's "installed" flag points at the set that just went away.
      queryClient.invalidateQueries({ queryKey: standardCatalogueKeys.all });
      queryClient.invalidateQueries({
        queryKey: syllabusVersionKeys.coverageAll,
      });
    },
  });
};
