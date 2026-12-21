import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import type { SyllabusObjective } from "../types/api/syllabus-topic";
import { syllabusKeys } from "./query-keys";

type LinkObjectiveStandardVariables = {
  objectiveId: string;
  /** `null` unlinks; the existing code stays as free text. */
  standardId: string | null;
};

/** Link an objective to a standard, or unlink it with `null`. Drafts only. */
export const linkObjectiveStandard = ({
  objectiveId,
  standardId,
}: LinkObjectiveStandardVariables): Promise<SyllabusObjective> => {
  return api.put(`learning-objectives/${objectiveId}/standard`, {
    standard_id: standardId,
  });
};

/** Mutation hook that links/unlinks and refreshes the version tree. */
export const useLinkObjectiveStandard = () => {
  const queryClient = useQueryClient();

  return useMutation<
    SyllabusObjective,
    ServerErrorResponse,
    LinkObjectiveStandardVariables
  >({
    mutationFn: (variables) => linkObjectiveStandard(variables),
    onSuccess: () => {
      // Covers the tree, version list, coverage and objective counts.
      queryClient.invalidateQueries({ queryKey: syllabusKeys.all });
    },
  });
};
