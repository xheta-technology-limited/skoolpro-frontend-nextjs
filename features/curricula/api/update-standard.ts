import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import type { UpdateStandardFormData } from "../schemas/update-standard-schema";
import { Standard } from "../types/api/standard-set";
import { standardSetKeys, syllabusVersionKeys } from "./query-keys";

/** The update response returns the standard without its children. */
export type UpdatedStandard = Omit<Standard, "children">;

type UpdateStandardVariables = {
  standardId: string;
  data: UpdateStandardFormData;
};

/**
 * Edit a standard in a school set. The parent can't change, and the API rejects
 * a code change once objectives link to the standard.
 */
export const updateStandard = ({
  standardId,
  data,
}: UpdateStandardVariables): Promise<UpdatedStandard> => {
  return api.patch(`standards/${standardId}`, {
    code: data.code.trim(),
    description: data.description.trim(),
  });
};

/** Mutation hook that edits a standard and refreshes the set and coverage. */
export const useUpdateStandard = () => {
  const queryClient = useQueryClient();

  return useMutation<
    UpdatedStandard,
    ServerErrorResponse,
    UpdateStandardVariables
  >({
    mutationFn: (variables) => {
      return updateStandard(variables);
    },
    onSuccess: () => {
      // Refreshes the set list's counts and the selected set's tree.
      queryClient.invalidateQueries({ queryKey: standardSetKeys.all });
      // Coverage rows carry the standard's code and description.
      queryClient.invalidateQueries({
        queryKey: syllabusVersionKeys.coverageAll,
      });
    },
  });
};
