import { useQuery, UseQueryOptions } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";

import {
  SyllabusTree,
  SyllabusTreeTopic,
} from "../types/api/syllabus-tree";
import { lessonPlanKeys } from "./query-keys";

/**
 * The API omits `subtopics` and `objectives` on leaf nodes, but the pickers
 * walk them as arrays. Fill them in once, at the boundary.
 */
function normalizeTopic(topic: SyllabusTreeTopic): SyllabusTreeTopic {
  return {
    ...topic,
    objectives: topic.objectives ?? [],
    subtopics: (topic.subtopics ?? []).map(normalizeTopic),
  };
}

/**
 * One syllabus version as a tree. The syllabus editor reads the same endpoint
 * from `features/curricula`; the feature boundary keeps this copy here rather
 * than importing across features.
 */
export const getSyllabusTree = async (
  versionId: string
): Promise<SyllabusTree> => {
  const tree = await api.get<SyllabusTree>(
    `syllabus-versions/${versionId}/tree`
  );

  return {
    ...tree,
    topics: (tree.topics ?? []).map(normalizeTopic),
  };
};

/** Query hook for a version's tree; idle until a version id is available. */
export const useSyllabusTree = (
  versionId?: string,
  options?: Partial<UseQueryOptions<SyllabusTree, ServerErrorResponse>>
) => {
  return useQuery<SyllabusTree, ServerErrorResponse>({
    queryFn: () => getSyllabusTree(versionId as string),
    queryKey: lessonPlanKeys.syllabusTree(versionId ?? ""),
    enabled: Boolean(versionId),
    ...options,
  });
};
