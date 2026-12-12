import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import { SyllabusTopicNode } from "../types/api/syllabus-topic";
import { syllabusKeys } from "./query-keys";

/** One topic's place in the arrangement; every topic and subtopic appears once. */
type ReorderTopicItem = {
  id: string;
  parent_id: string | null;
  /** Position within its parent, starting at 1. */
  sequence: number;
};

type ReorderTopicsVariables = {
  versionId: string;
  items: ReorderTopicItem[];
};

/**
 * Save a draft's whole topic arrangement after a drag. The response is the
 * reordered top-level topics (this endpoint returns a plain list, not the
 * `{ version, topics }` tree object).
 */
export const reorderTopics = ({
  versionId,
  items,
}: ReorderTopicsVariables): Promise<SyllabusTopicNode[]> => {
  return api.put(`syllabus-versions/${versionId}/topics/reorder`, { items });
};

/** Mutation hook that reorders topics and refreshes the version tree. */
export const useReorderTopics = () => {
  const queryClient = useQueryClient();

  return useMutation<
    SyllabusTopicNode[],
    ServerErrorResponse,
    ReorderTopicsVariables
  >({
    mutationFn: reorderTopics,
    onSuccess: () => {
      // Covers the version's tree and the list's topic counts.
      queryClient.invalidateQueries({ queryKey: syllabusKeys.all });
    },
  });
};
