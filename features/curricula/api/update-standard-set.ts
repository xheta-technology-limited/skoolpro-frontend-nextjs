import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import type { UpdateStandardSetFormData } from "../schemas/update-standard-set-schema";
import { StandardSet } from "../types/api/standard-set";
import { standardSetKeys } from "./query-keys";

// The update response omits standards_count, like the create response.
type UpdatedStandardSet = Omit<StandardSet, "standards_count">;

type UpdateStandardSetVariables = {
  standardSetId: string;
  data: UpdateStandardSetFormData;
};

/**
 * Update a standard set. Only the fields present in `data` change; shipped
 * sets accept `is_active` alone.
 */
export const updateStandardSet = ({
  standardSetId,
  data,
}: UpdateStandardSetVariables): Promise<UpdatedStandardSet> => {
  return api.patch(`standard-sets/${standardSetId}`, data);
};

/** Mutation hook that updates a set and refreshes the set lists. */
export const useUpdateStandardSet = () => {
  const queryClient = useQueryClient();

  return useMutation<
    UpdatedStandardSet,
    ServerErrorResponse,
    UpdateStandardSetVariables
  >({
    mutationFn: (variables) => {
      return updateStandardSet(variables);
    },
    onSuccess: () => {
      // Covers both the filtered list and the detail cache.
      queryClient.invalidateQueries({ queryKey: standardSetKeys.all });
    },
  });
};
