import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import { syllabusKeys } from "./query-keys";

type DeleteTopicVariables = {
  topicId: string;
};

/**
 * Remove a topic with its subtopics and objectives. The siblings are
 * renumbered; only a draft version can be edited.
 */
export const deleteTopic = ({
  topicId,
}: DeleteTopicVariables): Promise<null> => {
  return api.delete(`curriculum-topics/${topicId}`);
};

/** Mutation hook that removes a topic and refreshes the version tree. */
export const useDeleteTopic = () => {
  const queryClient = useQueryClient();

  return useMutation<null, ServerErrorResponse, DeleteTopicVariables>({
    mutationFn: deleteTopic,
    onSuccess: () => {
      // Covers the version's tree, topic counts and standards coverage.
      queryClient.invalidateQueries({ queryKey: syllabusKeys.all });
    },
  });
};
