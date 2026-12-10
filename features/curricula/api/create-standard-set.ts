import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import type { CreateStandardSetFormData } from "../schemas/create-standard-set-schema";
import { StandardSet } from "../types/api/standard-set";
import { standardSetKeys } from "./query-keys";

// The create response omits standards_count; the list endpoint adds it.
type CreatedStandardSet = Omit<StandardSet, "standards_count">;

/** Create a school standard set. */
export const createStandardSet = (
  data: CreateStandardSetFormData
): Promise<CreatedStandardSet> => {
  return api.post("standard-sets", data);
};

/** Mutation hook that creates a standard set and refreshes the set lists. */
export const useCreateStandardSet = () => {
  const queryClient = useQueryClient();

  return useMutation<
    CreatedStandardSet,
    ServerErrorResponse,
    CreateStandardSetFormData
  >({
    mutationFn: (data) => {
      return createStandardSet(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: standardSetKeys.all });
    },
  });
};
