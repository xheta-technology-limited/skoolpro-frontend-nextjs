import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import { SyllabusObjective } from "../types/api/syllabus-topic";
import { syllabusKeys } from "./query-keys";

type ReorderObjectivesVariables = {
  topicId: string;
  /** Every objective on the topic exactly once, in the new order. */
  ids: string[];
};

/** Reorder a topic's objectives. */
export const reorderObjectives = ({
  topicId,
  ids,
}: ReorderObjectivesVariables): Promise<SyllabusObjective[]> => {
  return api.put(`curriculum-topics/${topicId}/objectives/reorder`, { ids });
};

/** Mutation hook that reorders objectives and refreshes the version tree. */
export const useReorderObjectives = () => {
  const queryClient = useQueryClient();

  return useMutation<
    SyllabusObjective[],
    ServerErrorResponse,
    ReorderObjectivesVariables
  >({
    mutationFn: reorderObjectives,
    onSuccess: () => {
      // Covers the version's tree and objective counts.
      queryClient.invalidateQueries({ queryKey: syllabusKeys.all });
    },
  });
};
