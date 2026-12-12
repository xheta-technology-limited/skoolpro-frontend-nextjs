import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import type { ReplacePrerequisitesFormData } from "../schemas/replace-prerequisites-schema";
import { SyllabusTopicNode } from "../types/api/syllabus-topic";
import { syllabusKeys } from "./query-keys";

/** The replace response omits the topic's objectives and subtopics. */
export type ReplacePrerequisitesResponse = Omit<
  SyllabusTopicNode,
  "objectives" | "subtopics"
>;

type ReplacePrerequisitesVariables = {
  topicId: string;
  data: ReplacePrerequisitesFormData;
};

/** Replace a topic's prerequisites; an empty list clears them. */
export const replacePrerequisites = ({
  topicId,
  data,
}: ReplacePrerequisitesVariables): Promise<ReplacePrerequisitesResponse> => {
  return api.put(`curriculum-topics/${topicId}/prerequisites`, data);
};

/** Mutation hook that saves prerequisites and refreshes the version tree. */
export const useReplacePrerequisites = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ReplacePrerequisitesResponse,
    ServerErrorResponse,
    ReplacePrerequisitesVariables
  >({
    mutationFn: (variables) => {
      return replacePrerequisites(variables);
    },
    onSuccess: () => {
      // Covers the tree's `prerequisite_ids`.
      queryClient.invalidateQueries({ queryKey: syllabusKeys.all });
    },
  });
};
