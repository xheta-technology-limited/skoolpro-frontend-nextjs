import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import type { CreateStandardFormData } from "../schemas/create-standard-schema";
import { Standard } from "../types/api/standard-set";
import { standardSetKeys, syllabusVersionKeys } from "./query-keys";

/** A newly created standard has no `children` key yet. */
export type CreateStandardResponse = Omit<Standard, "children">;

type CreateStandardVariables = {
  standardSetId: string;
  data: CreateStandardFormData;
};

/** Empty fields map to `null`, which the API accepts. */
const toTextOrNull = (value?: string | null) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

/** Add a standard to a school set. */
export const createStandard = ({
  standardSetId,
  data,
}: CreateStandardVariables): Promise<CreateStandardResponse> => {
  return api.post(`standard-sets/${standardSetId}/standards`, {
    code: data.code.trim(),
    description: data.description.trim(),
    parent_id: toTextOrNull(data.parent_id),
  });
};

/** Mutation hook that adds a standard and refreshes the set and its tree. */
export const useCreateStandard = () => {
  const queryClient = useQueryClient();

  return useMutation<
    CreateStandardResponse,
    ServerErrorResponse,
    CreateStandardVariables
  >({
    mutationFn: (variables) => {
      return createStandard(variables);
    },
    onSuccess: () => {
      // Prefix key: refreshes the set list's standards_count and the tree.
      queryClient.invalidateQueries({ queryKey: standardSetKeys.all });
      // A new standard needs a row in every coverage table for the set.
      queryClient.invalidateQueries({
        queryKey: syllabusVersionKeys.coverageAll,
      });
    },
  });
};
